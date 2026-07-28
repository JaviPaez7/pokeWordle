const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

/** Prefer a concrete free model; fall back to the free router. */
const FREE_MODELS = [
  "openai/gpt-oss-20b:free",
  "google/gemma-4-26b-a4b-it:free",
  "nvidia/nemotron-nano-9b-v2:free",
  "openrouter/free",
] as const;

type OpenRouterMessage = {
  role?: string;
  content?: unknown;
  reasoning?: unknown;
};

function extractText(message: OpenRouterMessage | undefined): string | null {
  if (!message) return null;

  const { content, reasoning } = message;

  if (typeof content === "string" && content.trim()) {
    return content.trim();
  }

  if (Array.isArray(content)) {
    const joined = content
      .map((part) => {
        if (typeof part === "string") return part;
        if (part && typeof part === "object" && "text" in part) {
          const text = (part as { text?: unknown }).text;
          return typeof text === "string" ? text : "";
        }
        return "";
      })
      .join("")
      .trim();
    if (joined) return joined;
  }

  if (typeof reasoning === "string" && reasoning.trim()) {
    // Some free reasoning models put the answer only in reasoning.
    const lines = reasoning
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    const last = lines[lines.length - 1];
    if (last && last.length < 400) return last;
  }

  return null;
}

async function callOpenRouter(model: string, prompt: string, apiKey: string): Promise<string> {
  const response = await fetch(OPENROUTER_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "https://pokewordle.javistudio.dev",
      "X-Title": "PokeWordle",
    },
    body: JSON.stringify({
      model,
      messages: [{ role: "user", content: prompt }],
    }),
    signal: AbortSignal.timeout(45_000),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const detail =
      typeof data?.error?.message === "string"
        ? data.error.message
        : `OpenRouter HTTP ${response.status}`;
    throw new Error(detail);
  }

  const text = extractText(data?.choices?.[0]?.message as OpenRouterMessage | undefined);
  if (!text) {
    throw new Error("OpenRouter devolvió una respuesta vacía");
  }

  return text;
}

export async function generateWithOpenRouter(prompt: string): Promise<string> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error("Falta OPENROUTER_API_KEY");
  }

  const errors: string[] = [];

  for (const model of FREE_MODELS) {
    try {
      return await callOpenRouter(model, prompt, apiKey);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      errors.push(`${model}: ${message}`);
    }
  }

  throw new Error(errors.join(" | ") || "OpenRouter no disponible");
}
