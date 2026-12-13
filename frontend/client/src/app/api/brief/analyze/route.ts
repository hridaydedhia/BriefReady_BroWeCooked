import { NextResponse } from "next/server";
import { z } from "zod";
import {
  calculateClarityScore,
  deriveDeliverablesChecklist,
  runMockBriefAnalysis,
} from "@/services/briefAnalysisService";
import type {
  BriefRequirement,
  ClarificationQuestion,
  PriorityLevel,
  RequirementCategory,
} from "@/types";

const RequestSchema = z.object({
  projectId: z.string().min(1),
  title: z.string().optional().default(""),
  category: z.string().optional().default(""),
  originalBriefText: z.string().min(1),
  expectedDeliverables: z.array(z.string()).optional().default([]),
  technicalConstraints: z.array(z.string()).optional().default([]),
  answeredClarifications: z
    .array(
      z.object({
        question: z.string(),
        answer: z.string(),
      })
    )
    .optional()
    .default([]),
});

const LlmRequirementSchema = z.object({
  key: z.string().min(1),
  title: z.string().min(2),
  description: z.string().min(2),
  category: z.enum(["confirmed", "unclear", "missing"]),
  domainTag: z.string().min(1),
  supportingQuote: z.string().optional().nullable(),
  clarificationNote: z.string().optional().nullable(),
  aiSuggestion: z.string().optional().nullable(),
});

const LlmClarificationSchema = z.object({
  requirementKey: z.string().optional().nullable(),
  question: z.string().min(5),
  rationale: z.string().min(5),
  priority: z.enum(["high", "medium", "low"]),
  sourceCategory: z.enum(["unclear", "missing"]),
  suggestedOptions: z.array(z.string()).max(4).optional().default([]),
});

const LlmBriefResponseSchema = z.object({
  requirements: z.array(LlmRequirementSchema).min(1).max(16),
  clarifications: z.array(LlmClarificationSchema).max(10),
});

function buildSystemPrompt(): string {
  return `You are BriefReady's Senior Project Scoping Assistant.
Your job is to turn a client's natural-language project brief (even if vague, messy, or conversational) into a clear, honest, traceable project scope BEFORE work begins.

Strict rules:
1. NEVER invent or assume requirements the client did not state.
2. For "confirmed" requirements:
   - ONLY mark an item "confirmed" if the client explicitly requested it in the brief, expected deliverables, technical constraints, or answered clarifications.
   - "supportingQuote" MUST be an EXACT verbatim substring copied from the client's text (do not paraphrase quotes).
3. For "unclear" requirements:
   - Use when the client mentioned something ambiguous or open-ended (e.g. "3D website", "modern look", "paid as per quality", "fast").
   - Include a verbatim "supportingQuote" if referencing a phrase they wrote, and a plain-language "clarificationNote" explaining what needs confirming.
4. For "missing" requirements:
   - Identify important gaps that are genuinely missing for this specific project type (e.g., target audience/goal, key user actions, content/branding readiness, timeline/budget expectations, mobile support).
   - Do NOT invent enterprise/developer jargon (such as SSO, SAML, Okta, Storybook, Figma Tokens, Next.js PRs) unless the client explicitly mentioned them.
   - Optionally include a brief, non-binding "aiSuggestion" clearly phrased as a recommendation.
5. For "clarifications":
   - Generate context-aware, plain-language questions that directly help the client turn vague ideas into actionable scope.
   - Link each question to a requirement via "requirementKey" matching one of the requirement "key" values.
   - Provide 2-4 concise, realistic "suggestedOptions" (short answer chips) so the client can answer quickly or customize.
   - If the brief is very short or vague (e.g. "make me a cool site"), keep requirements honest (flagging the core gap as "unclear" or "missing") and ask high-value discovery questions rather than fabricating deliverables.

Return ONLY valid JSON matching this exact shape:
{
  "requirements": [
    {
      "key": "req-1",
      "title": "Short clear title",
      "description": "Plain-language explanation",
      "category": "confirmed" | "unclear" | "missing",
      "domainTag": "Core Product" | "Booking & Flows" | "Design & 3D" | "Visuals & UX" | "Responsive UX" | "Timeline & Budget" | "Content & Assets" | "Architecture" | "Integrations",
      "supportingQuote": "exact verbatim substring or null",
      "clarificationNote": "what is ambiguous or missing, or null",
      "aiSuggestion": "optional non-confirmed suggestion, or null"
    }
  ],
  "clarifications": [
    {
      "requirementKey": "req-1",
      "question": "Context-aware question in plain language?",
      "rationale": "Why clarifying this prevents scope creep or rework.",
      "priority": "high" | "medium" | "low",
      "sourceCategory": "unclear" | "missing",
      "suggestedOptions": ["Option A", "Option B", "Option C"]
    }
  ]
}`;
}

function buildUserPrompt(input: z.infer<typeof RequestSchema>): string {
  const parts = [
    input.title ? `Project Title: ${input.title}` : "",
    input.category ? `Category: ${input.category}` : "",
    `Original Client Brief:\n"""\n${input.originalBriefText.trim()}\n"""`,
    input.expectedDeliverables.length > 0
      ? `Explicit Expected Deliverables:\n- ${input.expectedDeliverables.join("\n- ")}`
      : "",
    input.technicalConstraints.length > 0
      ? `Technical Constraints:\n- ${input.technicalConstraints.join("\n- ")}`
      : "",
    input.answeredClarifications.length > 0
      ? `Already Answered Clarifications:\n${input.answeredClarifications
          .map((c) => `Q: ${c.question}\nA: ${c.answer}`)
          .join("\n\n")}`
      : "",
  ].filter(Boolean);

  return parts.join("\n\n");
}

function findVerbatimMatch(sourceText: string, candidate?: string | null): string | undefined {
  if (!candidate) return undefined;
  const trimmed = candidate.trim();
  if (!trimmed) return undefined;
  if (sourceText.includes(trimmed)) return trimmed;

  const lowerSource = sourceText.toLowerCase();
  const idx = lowerSource.indexOf(trimmed.toLowerCase());
  if (idx !== -1) {
    return sourceText.slice(idx, idx + trimmed.length);
  }
  return undefined;
}

function groundLlmOutput(
  projectId: string,
  input: z.infer<typeof RequestSchema>,
  parsed: z.infer<typeof LlmBriefResponseSchema>
) {
  const combinedSource = [
    input.originalBriefText,
    ...input.expectedDeliverables,
    ...input.technicalConstraints,
    ...input.answeredClarifications.map((c) => c.answer),
  ].join("\n");

  const keyToReqId = new Map<string, string>();
  const requirements: BriefRequirement[] = parsed.requirements.map((item, idx) => {
    const id = `${projectId}-ai-r-${idx + 1}`;
    keyToReqId.set(item.key, id);

    const verifiedQuote = findVerbatimMatch(combinedSource, item.supportingQuote);
    let category: RequirementCategory = item.category;

    // Anti-hallucination guard: confirmed items MUST have a verbatim quote
    if (category === "confirmed" && !verifiedQuote) {
      category = "unclear";
    }

    return {
      id,
      title: item.title.trim(),
      description: item.description.trim(),
      category,
      domainTag: item.domainTag.trim(),
      supportingQuote: verifiedQuote,
      clarificationNote:
        item.clarificationNote?.trim() ||
        (category !== "confirmed" && !verifiedQuote
          ? "Mentioned or implied without an exact verbatim specification in the brief."
          : undefined),
      aiSuggestion: item.aiSuggestion?.trim() || undefined,
    };
  });

  const clarifications: ClarificationQuestion[] = parsed.clarifications.map((c, idx) => {
    const linkedReqId = c.requirementKey ? keyToReqId.get(c.requirementKey) : undefined;
    return {
      id: `${projectId}-ai-q-${idx + 1}`,
      projectId,
      requirementId: linkedReqId,
      question: c.question.trim(),
      rationale: c.rationale.trim(),
      priority: c.priority as PriorityLevel,
      sourceCategory: c.sourceCategory,
      suggestedOptions: c.suggestedOptions.filter(Boolean).slice(0, 4),
    };
  });

  const deliverablesChecklist = deriveDeliverablesChecklist({
    projectId,
    originalBrief: input.originalBriefText,
    requirements,
    clarifications,
    expectedDeliverables: input.expectedDeliverables,
  });

  const clarityScore = calculateClarityScore(requirements, clarifications);

  return {
    requirements,
    clarifications,
    deliverablesChecklist,
    clarityScore,
  };
}

async function callGemini(
  apiKey: string,
  systemPrompt: string,
  userPrompt: string
): Promise<unknown> {
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: userPrompt }] }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: "application/json",
        },
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Gemini API error (${res.status}): ${errText.slice(0, 200)}`);
    }

    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText || typeof rawText !== "string") {
      throw new Error("Gemini returned empty content.");
    }
    return JSON.parse(rawText);
  } finally {
    clearTimeout(timeout);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsedInput = RequestSchema.safeParse(body);
    if (!parsedInput.success) {
      return NextResponse.json(
        { error: "Invalid brief analysis payload", details: parsedInput.error.flatten() },
        { status: 400 }
      );
    }

    const input = parsedInput.data;
    const geminiKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || "").trim();

    if (geminiKey) {
      const systemPrompt = buildSystemPrompt();
      const userPrompt = buildUserPrompt(input);

      try {
        const rawJson = await callGemini(geminiKey, systemPrompt, userPrompt);
        const validated = LlmBriefResponseSchema.parse(rawJson);
        const grounded = groundLlmOutput(input.projectId, input, validated);

        return NextResponse.json({
          ...grounded,
          isMockedAi: false,
          analysisSource: "ai",
          provider: "gemini",
        });
      } catch (aiError) {
        const fallback = runMockBriefAnalysis(
          input.projectId,
          input.originalBriefText,
          input.expectedDeliverables,
          input.technicalConstraints
        );
        return NextResponse.json({
          ...fallback,
          isMockedAi: true,
          analysisSource: "heuristic_fallback",
          provider: "heuristic",
          fallbackReason:
            aiError instanceof Error ? aiError.message : "Gemini request failed; used fallback.",
        });
      }
    }

    const fallback = runMockBriefAnalysis(
      input.projectId,
      input.originalBriefText,
      input.expectedDeliverables,
      input.technicalConstraints
    );

    return NextResponse.json({
      ...fallback,
      isMockedAi: true,
      analysisSource: "heuristic_fallback",
      provider: "heuristic",
      fallbackReason: "No GEMINI_API_KEY configured on server.",
    });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Unexpected error analyzing brief",
      },
      { status: 500 }
    );
  }
}

