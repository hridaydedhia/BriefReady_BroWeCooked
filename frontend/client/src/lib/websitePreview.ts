export type WebsiteEmbedStatus =
  | "checking"
  | "allowed"
  | "blocked"
  | "unreachable"
  | "unknown"
  | "invalid";

export interface WebsiteEmbedCheckResult {
  embedStatus: Exclude<WebsiteEmbedStatus, "checking">;
  submittedUrl: string;
  finalUrl?: string;
  httpStatus?: number;
  xFrameOptions?: string | null;
  frameAncestors?: string | null;
  reason: string;
}

export type WebsiteViewportMode = "desktop" | "tablet" | "mobile";

/**
 * Checks whether an IPv4 or IPv6 literal belongs to loopback, private,
 * link-local, CGNAT, multicast, or unspecified address ranges.
 */
export function isPrivateOrReservedIp(rawIp: string): boolean {
  const ip = rawIp.trim().toLowerCase().replace(/^\[|\]$/g, "");
  if (!ip) return true;

  // Handle IPv4-mapped IPv6 addresses (e.g. ::ffff:127.0.0.1 or ::ffff:7f00:1)
  if (ip.startsWith("::ffff:")) {
    const mapped = ip.slice("::ffff:".length);
    if (mapped.includes(".")) {
      return isPrivateOrReservedIp(mapped);
    }
    const hexParts = mapped.split(":");
    if (hexParts.length === 2) {
      const high = parseInt(hexParts[0], 16);
      const low = parseInt(hexParts[1], 16);
      if (!Number.isNaN(high) && !Number.isNaN(low)) {
        const ipv4 = `${(high >> 8) & 0xff}.${high & 0xff}.${(low >> 8) & 0xff}.${low & 0xff}`;
        return isPrivateOrReservedIp(ipv4);
      }
    }
  }

  // IPv4 checks
  const ipv4Match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(ip);
  if (ipv4Match) {
    const [a, b, c, d] = ipv4Match.slice(1).map((n) => Number(n));
    if ([a, b, c, d].some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
      return true;
    }
    if (a === 0) return true; // 0.0.0.0/8
    if (a === 10) return true; // 10.0.0.0/8
    if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
    if (a === 127) return true; // 127.0.0.0/8 loopback
    if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local / cloud metadata
    if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
    if (a === 192 && b === 0 && c === 0) return true; // 192.0.0.0/24
    if (a === 192 && b === 168) return true; // 192.168.0.0/16
    if (a === 198 && (b === 18 || b === 19)) return true; // 198.18.0.0/15 benchmark
    if (a >= 224) return true; // multicast & reserved
    return false;
  }

  // IPv6 checks
  if (ip.includes(":")) {
    if (ip === "::" || ip === "::1") return true;
    if (ip.startsWith("fc") || ip.startsWith("fd")) return true; // fc00::/7 unique local
    if (/^fe[89ab]/.test(ip)) return true; // fe80::/10 link-local
    if (ip.startsWith("ff")) return true; // multicast
    if (ip.startsWith("0:") || ip.startsWith("0000:")) return true;
    return false;
  }

  return false;
}

/**
 * Validates a submitted website preview URL.
 * Strictly requires HTTP or HTTPS and blocks credentials, localhost,
 * internal hostnames, and private/link-local IP literals.
 */
export function validateWebsitePreviewUrl(rawUrl: string): {
  valid: boolean;
  normalizedUrl?: string;
  reason?: string;
} {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, reason: "Please enter a website URL (https://...)." };
  }
  if (trimmed.length > 2048) {
    return { valid: false, reason: "Website URL exceeds the 2048 character limit." };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      reason: "Enter a valid HTTP or HTTPS URL (for example, https://example.com).",
    };
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return {
      valid: false,
      reason: "Only http:// and https:// website destinations are permitted.",
    };
  }

  if (parsed.username || parsed.password) {
    return {
      valid: false,
      reason: "URLs containing embedded credentials are not permitted.",
    };
  }

  const host = parsed.hostname.toLowerCase();
  if (
    !host ||
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    isPrivateOrReservedIp(host)
  ) {
    return {
      valid: false,
      reason: "Localhost and private network addresses are blocked for security.",
    };
  }

  return { valid: true, normalizedUrl: parsed.toString() };
}

function extractFrameAncestorsTokens(cspHeader: string | null | undefined): string[] | null {
  if (!cspHeader) return null;

  // Multiple CSP policies may be comma-joined or semicolon-separated
  const policies = cspHeader.split(",");
  const restrictiveDirectives: string[][] = [];

  for (const policy of policies) {
    const directives = policy.split(";");
    for (const directive of directives) {
      const trimmed = directive.trim();
      if (!trimmed) continue;
      const parts = trimmed.split(/\s+/);
      if (parts[0]?.toLowerCase() === "frame-ancestors") {
        restrictiveDirectives.push(parts.slice(1).map((t) => t.toLowerCase()));
      }
    }
  }

  if (restrictiveDirectives.length === 0) return null;
  // Combine tokens across directives; if any policy has 'none', treat as 'none'
  if (restrictiveDirectives.some((tokens) => tokens.includes("'none'") || tokens.length === 0)) {
    return ["'none'"];
  }
  // Return the narrowest (last/strictest) directive tokens
  return restrictiveDirectives[restrictiveDirectives.length - 1];
}

function originMatchesCspToken(
  token: string,
  appOrigin?: string | null,
  targetOrigin?: string | null
): boolean {
  const normalized = token.trim().toLowerCase();
  if (!normalized) return false;
  if (normalized === "*") return true;
  if (normalized === "https:" && appOrigin?.startsWith("https://")) return true;
  if (normalized === "http:" && appOrigin?.startsWith("http://")) return true;
  if (normalized === "'self'") {
    return Boolean(appOrigin && targetOrigin && appOrigin.toLowerCase() === targetOrigin.toLowerCase());
  }
  if (!appOrigin) return false;
  try {
    const appUrl = new URL(appOrigin);
    if (normalized.includes("://")) {
      const tokenUrl = new URL(normalized.replace("*.", "wildcard."));
      if (normalized.includes("*.")) {
        const suffix = tokenUrl.hostname.replace(/^wildcard\./, "");
        return (
          appUrl.protocol === tokenUrl.protocol &&
          (appUrl.hostname === suffix || appUrl.hostname.endsWith(`.${suffix}`))
        );
      }
      return appUrl.origin.toLowerCase() === tokenUrl.origin.toLowerCase();
    }
    if (normalized.startsWith("*.")) {
      const suffix = normalized.slice(2);
      return appUrl.hostname === suffix || appUrl.hostname.endsWith(`.${suffix}`);
    }
    return appUrl.hostname.toLowerCase() === normalized;
  } catch {
    return false;
  }
}

/**
 * Evaluates HTTP framing response headers (CSP frame-ancestors & X-Frame-Options)
 * to determine whether a cross-origin browser iframe is permitted to render the site.
 */
export function evaluateFrameHeaders(input: {
  xFrameOptions?: string | null;
  contentSecurityPolicy?: string | null;
  appOrigin?: string | null;
  targetOrigin?: string | null;
  targetHost?: string;
}): {
  embedStatus: "allowed" | "blocked";
  xFrameOptions: string | null;
  frameAncestors: string | null;
  reason: string;
} {
  const hostLabel = input.targetHost || "This website";
  const xfoRaw = input.xFrameOptions?.trim() || null;
  const frameAncestorsTokens = extractFrameAncestorsTokens(input.contentSecurityPolicy);
  const frameAncestorsRaw = frameAncestorsTokens ? frameAncestorsTokens.join(" ") : null;

  // Per CSP spec, frame-ancestors supersedes X-Frame-Options in modern browsers
  if (frameAncestorsTokens) {
    const allowedByCsp =
      !frameAncestorsTokens.includes("'none'") &&
      frameAncestorsTokens.some((tok) =>
        originMatchesCspToken(tok, input.appOrigin, input.targetOrigin)
      );

    if (!allowedByCsp) {
      return {
        embedStatus: "blocked",
        xFrameOptions: xfoRaw,
        frameAncestors: frameAncestorsRaw,
        reason: `${hostLabel} sends Content-Security-Policy: frame-ancestors ${frameAncestorsRaw}${
          xfoRaw ? ` (and X-Frame-Options: ${xfoRaw})` : ""
        }, which instructs browsers to block embedded iframes.`,
      };
    }

    return {
      embedStatus: "allowed",
      xFrameOptions: xfoRaw,
      frameAncestors: frameAncestorsRaw,
      reason: `${hostLabel} permits iframe embedding via Content-Security-Policy: frame-ancestors ${frameAncestorsRaw}.`,
    };
  }

  if (xfoRaw) {
    const normalizedXfo = xfoRaw.toUpperCase();
    const isSameOrigin = Boolean(
      input.appOrigin &&
        input.targetOrigin &&
        input.appOrigin.toLowerCase() === input.targetOrigin.toLowerCase()
    );

    if (normalizedXfo.includes("DENY")) {
      return {
        embedStatus: "blocked",
        xFrameOptions: xfoRaw,
        frameAncestors: null,
        reason: `${hostLabel} sends X-Frame-Options: ${xfoRaw}, which prevents browsers from rendering it inside an embedded iframe.`,
      };
    }

    if (normalizedXfo.includes("SAMEORIGIN") && !isSameOrigin) {
      return {
        embedStatus: "blocked",
        xFrameOptions: xfoRaw,
        frameAncestors: null,
        reason: `${hostLabel} sends X-Frame-Options: ${xfoRaw}, which only allows embedding on its own domain.`,
      };
    }

    if (normalizedXfo.startsWith("ALLOW-FROM")) {
      const allowedOrigin = normalizedXfo.replace(/^ALLOW-FROM\s+/i, "").trim().toLowerCase();
      if (!input.appOrigin || input.appOrigin.toLowerCase() !== allowedOrigin) {
        return {
          embedStatus: "blocked",
          xFrameOptions: xfoRaw,
          frameAncestors: null,
          reason: `${hostLabel} sends X-Frame-Options: ${xfoRaw}, restricting embedding to another origin.`,
        };
      }
    }
  }

  return {
    embedStatus: "allowed",
    xFrameOptions: xfoRaw,
    frameAncestors: null,
    reason: `${hostLabel} did not send X-Frame-Options or CSP frame-ancestors restrictions.`,
  };
}
