/**
 * Server-side helper for Gemini content generation.
 * Supports both Vertex AI Express Mode keys (`AQ....`) and standard Google AI Studio keys (`AIza...`).
 */
export async function generateGeminiJson<T>(input: {
  prompt: string;
  temperature?: number;
  timeoutMs?: number;
}): Promise<T | null> {
  const apiKey = (
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    ""
  ).trim();
  if (!apiKey) return null;

  const isVertexExpressKey = apiKey.startsWith("AQ.");
  const model = "gemini-2.5-flash";
  const url = isVertexExpressKey
    ? `https://aiplatform.googleapis.com/v1/publishers/google/models/${model}:generateContent`
    : `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
        apiKey
      )}`;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (isVertexExpressKey) {
    headers["x-goog-api-key"] = apiKey;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), input.timeoutMs ?? 9000);

  try {
    const response = await fetch(url, {
      method: "POST",
      headers,
      signal: controller.signal,
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: input.prompt }],
          },
        ],
        generationConfig: {
          temperature: input.temperature ?? 0.25,
          responseMimeType: "application/json",
        },
      }),
    });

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

    return JSON.parse(cleanedJson) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
