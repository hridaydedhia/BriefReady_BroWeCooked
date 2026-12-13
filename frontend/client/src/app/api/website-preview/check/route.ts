import dns from "node:dns/promises";
import { NextRequest, NextResponse } from "next/server";
import {
  WebsiteEmbedCheckResult,
  evaluateFrameHeaders,
  isPrivateOrReservedIp,
  validateWebsitePreviewUrl,
} from "@/lib/websitePreview";

const MAX_REDIRECTS = 3;
const FETCH_TIMEOUT_MS = 5000;

async function assertHostResolvesToPublicIp(hostname: string): Promise<{
  ok: boolean;
  reason?: string;
}> {
  if (isPrivateOrReservedIp(hostname)) {
    return {
      ok: false,
      reason: "Private or loopback IP addresses are not permitted.",
    };
  }

  try {
    const records = await dns.lookup(hostname, { all: true, verbatim: true });
    if (!records.length) {
      return {
        ok: false,
        reason: `Could not resolve hostname ${hostname}.`,
      };
    }
    for (const record of records) {
      if (isPrivateOrReservedIp(record.address)) {
        return {
          ok: false,
          reason: "Destination resolves to a private or loopback network address and was blocked.",
        };
      }
    }
    return { ok: true };
  } catch {
    return {
      ok: false,
      reason: `Could not resolve hostname ${hostname}. Check that the website URL is reachable.`,
    };
  }
}

async function fetchHeadersSafely(
  initialUrl: string
): Promise<{
  response?: Response;
  finalUrl: string;
  errorStatus?: "invalid" | "unreachable";
  errorReason?: string;
}> {
  let currentUrl = initialUrl;

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const urlValidation = validateWebsitePreviewUrl(currentUrl);
    if (!urlValidation.valid || !urlValidation.normalizedUrl) {
      return {
        finalUrl: currentUrl,
        errorStatus: "invalid",
        errorReason: urlValidation.reason || "Invalid website URL.",
      };
    }

    const parsed = new URL(urlValidation.normalizedUrl);
    const dnsCheck = await assertHostResolvesToPublicIp(parsed.hostname);
    if (!dnsCheck.ok) {
      return {
        finalUrl: urlValidation.normalizedUrl,
        errorStatus: dnsCheck.reason?.includes("blocked") ? "invalid" : "unreachable",
        errorReason: dnsCheck.reason || "Host could not be reached.",
      };
    }

    const requestHeaders = {
      "User-Agent": "BriefReady-PreviewCompatibilityCheck/1.0",
      Accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.8",
    };

    let res: Response;
    try {
      res = await fetch(urlValidation.normalizedUrl, {
        method: "HEAD",
        redirect: "manual",
        headers: requestHeaders,
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      });

      // Some servers reject HEAD with 405/501; fall back to GET and cancel body immediately
      if (res.status === 405 || res.status === 501) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
        try {
          res = await fetch(urlValidation.normalizedUrl, {
            method: "GET",
            redirect: "manual",
            headers: requestHeaders,
            signal: controller.signal,
          });
          await res.body?.cancel().catch(() => {});
        } finally {
          clearTimeout(timer);
        }
      }
    } catch {
      return {
        finalUrl: urlValidation.normalizedUrl,
        errorStatus: "unreachable",
        errorReason: `Could not connect to ${parsed.hostname} within ${FETCH_TIMEOUT_MS / 1000}s to inspect embedding headers.`,
      };
    }

    if (res.status >= 300 && res.status < 400) {
      const location = res.headers.get("location");
      if (location && hop < MAX_REDIRECTS) {
        try {
          currentUrl = new URL(location, urlValidation.normalizedUrl).toString();
          continue;
        } catch {
          return {
            finalUrl: urlValidation.normalizedUrl,
            errorStatus: "unreachable",
            errorReason: "Destination returned a malformed redirect location.",
          };
        }
      }
    }

    return { response: res, finalUrl: urlValidation.normalizedUrl };
  }

  return {
    finalUrl: currentUrl,
    errorStatus: "unreachable",
    errorReason: "Too many redirects while checking destination headers.",
  };
}

export async function GET(request: NextRequest) {
  const rawUrl = request.nextUrl.searchParams.get("url") || "";
  const urlValidation = validateWebsitePreviewUrl(rawUrl);

  if (!urlValidation.valid || !urlValidation.normalizedUrl) {
    const payload: WebsiteEmbedCheckResult = {
      embedStatus: "invalid",
      submittedUrl: rawUrl,
      reason: urlValidation.reason || "Invalid website URL.",
    };
    return NextResponse.json(payload, {
      status: 400,
      headers: { "Cache-Control": "no-store" },
    });
  }

  const submittedUrl = urlValidation.normalizedUrl;
  const appOrigin =
    request.headers.get("origin") ||
    (request.headers.get("host")
      ? `${request.headers.get("x-forwarded-proto") || "https"}://${request.headers.get("host")}`
      : null);

  const fetchResult = await fetchHeadersSafely(submittedUrl);

  if (!fetchResult.response) {
    const payload: WebsiteEmbedCheckResult = {
      embedStatus: fetchResult.errorStatus === "invalid" ? "invalid" : "unreachable",
      submittedUrl,
      finalUrl: fetchResult.finalUrl,
      reason:
        fetchResult.errorReason ||
        "Could not inspect embedding headers for this website.",
    };
    return NextResponse.json(payload, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  }

  const res = fetchResult.response;
  const finalParsed = new URL(fetchResult.finalUrl);
  const xFrameOptions = res.headers.get("x-frame-options");
  const contentSecurityPolicy = res.headers.get("content-security-policy");

  const headerVerdict = evaluateFrameHeaders({
    xFrameOptions,
    contentSecurityPolicy,
    appOrigin,
    targetOrigin: finalParsed.origin,
    targetHost: finalParsed.hostname,
  });

  if (headerVerdict.embedStatus === "blocked") {
    const payload: WebsiteEmbedCheckResult = {
      embedStatus: "blocked",
      submittedUrl,
      finalUrl: fetchResult.finalUrl,
      httpStatus: res.status,
      xFrameOptions: headerVerdict.xFrameOptions,
      frameAncestors: headerVerdict.frameAncestors,
      reason: headerVerdict.reason,
    };
    return NextResponse.json(payload, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  }

  // If the server returned 401/403/429/5xx without explicit frame headers, be honest that
  // header verification was inconclusive (e.g. bot protection or login wall).
  if (res.status >= 400) {
    const payload: WebsiteEmbedCheckResult = {
      embedStatus: "unknown",
      submittedUrl,
      finalUrl: fetchResult.finalUrl,
      httpStatus: res.status,
      xFrameOptions: headerVerdict.xFrameOptions,
      frameAncestors: headerVerdict.frameAncestors,
      reason: `${finalParsed.hostname} responded with HTTP ${res.status} to the compatibility check. Embedding could not be verified beforehand — if the frame appears blank or restricted, open the website directly.`,
    };
    return NextResponse.json(payload, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  }

  const payload: WebsiteEmbedCheckResult = {
    embedStatus: "allowed",
    submittedUrl,
    finalUrl: fetchResult.finalUrl,
    httpStatus: res.status,
    xFrameOptions: headerVerdict.xFrameOptions,
    frameAncestors: headerVerdict.frameAncestors,
    reason: headerVerdict.reason,
  };

  return NextResponse.json(payload, {
    status: 200,
    headers: { "Cache-Control": "no-store" },
  });
}
