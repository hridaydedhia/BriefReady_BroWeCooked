import { NextRequest, NextResponse } from "next/server";
import { generateGeminiJson } from "@/lib/geminiServer";
import { generateMockAnnotationInterpretation } from "@/services/briefAnalysisService";
import { AnnotationAIInterpretation } from "@/types";

interface GeminiInterpretationPayload {
  summary?: string;
  proposedAction?: string;
  affectedComponent?: string;
  impactLevel?: "Low" | "Medium" | "High";
}

export async function POST(req: NextRequest) {
  let body: {
    comment?: string;
    projectTitle?: string;
    projectCategory?: string;
    screenshotTitle?: string;
    mediaKind?: string;
    shape?: "pin" | "region";
    x?: number;
    y?: number;
    pageNumber?: number;
    timestampSec?: number;
    websiteUrl?: string;
    websiteViewport?: string;
  };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const comment = String(body.comment || "").trim();
  if (!comment) {
    return NextResponse.json({ error: "comment is required" }, { status: 400 });
  }

  const contextLines = [
    body.projectTitle ? `Project: ${body.projectTitle}` : null,
    body.projectCategory ? `Category: ${body.projectCategory}` : null,
    body.screenshotTitle ? `Deliverable / Screen: ${body.screenshotTitle}` : null,
    body.mediaKind ? `Media Type: ${body.mediaKind}` : null,
    body.shape ? `Annotation Shape: ${body.shape}` : null,
    typeof body.x === "number" && typeof body.y === "number"
      ? `Coordinates: (${body.x}%, ${body.y}%)`
      : null,
    typeof body.pageNumber === "number" ? `PDF Page: ${body.pageNumber}` : null,
    typeof body.timestampSec === "number"
      ? `Video Timestamp: ${body.timestampSec}s`
      : null,
    body.websiteUrl
      ? `Website URL: ${body.websiteUrl} (${body.websiteViewport || "desktop"})`
      : null,
  ]
    .filter(Boolean)
    .join("\n");

  const prompt = `You are BriefReady's Senior Product & Engineering Reviewer. A client placed a visual review annotation on a deliverable.
Translate the client's exact comment into a concise, tailored implementation interpretation for the freelancer.

Rules:
- NEVER output generic boilerplate like "Update layout and copy in the next preview version."
- "summary": 1 crisp sentence explaining what the client wants changed based directly on their comment and target area.
- "proposedAction": 1-2 specific, concrete technical or creative actions the freelancer should execute to resolve THIS exact comment (mention exact elements, behavior, styles, content, or media details referenced by the client).
- "affectedComponent": short specific target label (e.g., "Hero CTA Button", "Pricing Card Contrast", "PDF Page 2 Table", "0:42 Voiceover Pacing", "Navigation Sidebar").
- "impactLevel": one of "Low", "Medium", or "High" ("High" for new features/scope additions, auth/payments, or broken flows; "Medium" for interactive/component changes; "Low" for copy/spacing/visual tweaks).

Context:
${contextLines || "Visual deliverable review"}

Client Annotation Comment:
"""
${comment}
"""

Return strictly valid JSON with keys: "summary", "proposedAction", "affectedComponent", "impactLevel".`;

  const ai = await generateGeminiJson<GeminiInterpretationPayload>({
    prompt,
    temperature: 0.35,
    timeoutMs: 8000,
  });

  if (
    ai &&
    typeof ai.summary === "string" &&
    ai.summary.trim() &&
    typeof ai.proposedAction === "string" &&
    ai.proposedAction.trim()
  ) {
    const validImpact =
      ai.impactLevel === "High" ||
      ai.impactLevel === "Medium" ||
      ai.impactLevel === "Low"
        ? ai.impactLevel
        : "Medium";

    const interpretation: AnnotationAIInterpretation = {
      summary: ai.summary.trim(),
      proposedAction: ai.proposedAction.trim(),
      affectedComponent:
        typeof ai.affectedComponent === "string" && ai.affectedComponent.trim()
          ? ai.affectedComponent.trim()
          : "Annotated Deliverable Area",
      impactLevel: validImpact,
      isAiSuggestion: true,
      specialistReviewState: "pending_specialist",
    };

    return NextResponse.json({
      interpretation,
      engine: "gemini",
    });
  }

  return NextResponse.json({
    interpretation: generateMockAnnotationInterpretation(comment),
    engine: "fallback",
  });
}
