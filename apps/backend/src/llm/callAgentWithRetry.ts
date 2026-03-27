import type { z } from "zod";
import { openai } from "./client.js";

type Message = {
  role: "system" | "user" | "assistant";
  content: string;
};

type CallAgentOptions<TSchema extends z.ZodTypeAny> = {
  schema: TSchema;
  buildMessages: (errorContext?: string) => Message[];
  model?: string;
};

function extractJson(content: string): unknown {
  const trimmed = content.trim();

  // Try direct parse first.
  try {
    return JSON.parse(trimmed);
  } catch {
    // Fall through.
  }

  // Try fenced JSON: ```json ... ```
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (fencedMatch?.[1]) {
    return JSON.parse(fencedMatch[1]);
  }

  // Try first JSON object/array substring.
  const bracketMatch = trimmed.match(/(\{[\s\S]*\}|\[[\s\S]*\])/);
  if (bracketMatch?.[1]) {
    return JSON.parse(bracketMatch[1]);
  }

  throw new Error("Failed to extract JSON from model response");
}

export async function callAgentWithRetry<TSchema extends z.ZodTypeAny>(
  options: CallAgentOptions<TSchema>,
): Promise<z.infer<TSchema>> {
  const { schema, buildMessages, model = "gpt-4.1-mini" } = options;

  let lastError: unknown;

  for (let attempt = 1; attempt <= 2; attempt++) {
    const errorContext =
      attempt === 1
        ? undefined
        : `The previous response did not match the required JSON schema. Validation/parse error: ${String(
            lastError,
          )}. Please fix your JSON and respond again.`;

    const messages = buildMessages(errorContext);

    const completion = await openai.chat.completions.create({
      model,
      messages,
      temperature: 0.2,
      response_format: { type: "json_object" },
    });

    const content = completion.choices[0]?.message?.content ?? "";

    try {
      const parsed = extractJson(content);
      const validated = schema.parse(parsed);
      return validated;
    } catch (err) {
      lastError = err;
      if (attempt === 2) throw err;
    }
  }

  // Should be unreachable because loop either returns or throws on attempt 2.
  throw new Error("callAgentWithRetry: unreachable");
}

