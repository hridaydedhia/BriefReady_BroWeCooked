import { NextRequest, NextResponse } from "next/server";
import {
  ExternalAiBriefPayload,
  groundExternalBriefAnalysis,
  runMockBriefAnalysis,
} from "@/services/briefAnalysisService";

async function runGeminiBriefAnalysis(input: {
  title?: string;
  category?: string;
  originalBriefText: string;
  expectedDeliverables: string[];
  technicalConstraints: string[];
}): Promise<ExternalAiBriefPayload | null> {
  const apiKey = (
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    ""
  ).trim();
  if (!apiKey) return null;

  const systemPrompt = `You are BriefReady's AI Scope Architect. Analyze a client's natural-language project brief into:
1. "requirements": array of { title, description, category ("confirmed"|"unclear"|"missing"), supportingQuote, clarificationNote, aiSuggestion, domainTag }.
   - CRITICAL RULE: A requirement may ONLY have category="confirmed" if "supportingQuote" is an EXACT verbatim substring copied character-for-character from the client's brief text.
   - Use plain, non-technical language appropriate for a business stakeholder.
   - Surface important missing requirements (e.g., user roles, payment rules, data sources, notifications, timeline/quality criteria) as "missing" or "unclear".
2. "clarifications": array of 2-6 high-value, context-aware questions { question, rationale, priority ("high"|"medium"|"low"), sourceCategory ("unclear"|"missing"), suggestedOptions (array of 3 concise options), relatedRequirementTitle }.
Return strictly valid JSON with keys "requirements" and "clarifications".`;

  const userPrompt = `Project Title: ${input.title || "Untitled Project"}
Category: ${input.category || "Web Application"}
Client Brief:
"""
${input.originalBriefText}
"""
Expected Deliverables: ${input.expectedDeliverables.join(", ") || "None specified"}
Technical Preferences: ${input.technicalConstraints.join(", ") || "None specified"}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }],
            },
          ],
          generationConfig: {
            temperature: 0.2,
            responseMimeType: "application/json",
          },
        }),
      }
    );

    if (!response.ok) return null;
    const payload = (await response.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const rawText = payload.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return null;

    const cleanedJson = rawText
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```$/i, "")
      .trim();

    return JSON.parse(cleanedJson) as ExternalAiBriefPayload;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function POST(req: NextRequest) {
  let body: {
    projectId?: string;
    title?: string;
    category?: string;
    originalBriefText?: string;
    expectedDeliverables?: string[];
    technicalConstraints?: string[];
  };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const projectId = String(body.projectId || `proj-${Date.now().toString(36)}`);
  const originalBriefText = String(body.originalBriefText || "").trim();
  const expectedDeliverables = Array.isArray(body.expectedDeliverables)
    ? body.expectedDeliverables.map(String)
    : [];
  const technicalConstraints = Array.isArray(body.technicalConstraints)
    ? body.technicalConstraints.map(String)
    : [];

  if (!originalBriefText) {
    return NextResponse.json(
      { error: "originalBriefText is required" },
      { status: 400 }
    );
  }

  const aiPayload = await runGeminiBriefAnalysis({
    title: body.title,
    category: body.category,
    originalBriefText,
    expectedDeliverables,
    technicalConstraints,
  });

  if (aiPayload) {
    const grounded = groundExternalBriefAnalysis(
      projectId,
      originalBriefText,
      aiPayload,
      expectedDeliverables,
      technicalConstraints
    );
    return NextResponse.json(grounded);
  }

  const fallback = runMockBriefAnalysis(
    projectId,
    originalBriefText,
    expectedDeliverables,
    technicalConstraints
  );

  return NextResponse.json(fallback);
}
