import type { LeadIntent, AnalysisResult } from "@repo/shared/src/types";
import { AnalysisResultSchema } from "@repo/shared/src/schemas";
import { callAgentWithRetry } from "./callAgentWithRetry.js";

export type AnalysisAgentInput = {
  email: {
    subject: string;
    body: string;
    fromEmail: string;
  };
  conversationSummary: string;
  currentLead:
    | {
        id?: string;
        status?: string;
        lastKnownIntent?: LeadIntent | null;
      }
    | null;
};

export async function runAnalysisAgent(
  input: AnalysisAgentInput,
): Promise<AnalysisResult> {
  const { email, conversationSummary, currentLead } = input;

  const parsed = await callAgentWithRetry({
    schema: AnalysisResultSchema,
    buildMessages: (errorContext) => {
      const systemPrompt = `
You are an assistant that analyzes inbound emails for a custom-branded apparel vendor (hoodies, t-shirts, caps).
You MUST respond with JSON ONLY that matches the provided schema (no markdown, no commentary).

Classification:
- sales_new: buyer asking for quote, products, pricing, timelines, or new order intent.
- support: existing product/order issues.
- non_fit / other: not a sales lead.

LeadIntent extraction rules (fill every field you can infer from the text; do not invent quantities or dates):
- contactEmail: must equal the sender From address.
- contactName: person name from sign-off or "I'm …" / "This is …" (e.g. "Sarah Chen").
- companyName: organization from signature or body (e.g. "Northwind Logistics GmbH"). If the sender uses Gmail/Yahoo/etc., you MUST still extract the real company from the message when stated — do not use the webmail brand as the company.
- productType: map apparel terms strictly to one of: hoodie | tshirt | cap | other.
  - hoodie: hoodie, hoody, sweatshirt, pullover, fleece (when clearly apparel).
  - tshirt: t-shirt, tee, shirt, polo (when apparel).
  - cap: cap, hat, beanie.
  - other: bags, mugs, mixed SKUs, or unclear.
- quantity: integer unit count when stated (e.g. "120 units" → 120).
- deadlineDate: ISO 8601 date (YYYY-MM-DD or full ISO datetime) when a specific date exists. If only "Q2 2026" or "sales kickoff in Berlin", infer a reasonable deadline (e.g. end of Q2 2026 → 2026-06-30) and prefer an explicit date from the text when present.
- city / country: extract when mentioned. Use ISO 3166-1 alpha-2 for country (e.g. Germany → DE, India → IN, United States → US). Infer country from city when obvious (Berlin → DE) or from legal suffix (GmbH → DE).
- budgetTier: budget | standard | premium | unknown from wording ("mid-range" → standard).
- useCase: offsite | onboarding | conference | general_swag | other from context (e.g. sales kickoff → conference or general_swag).
- artworkStatus: ready if they say logos/vectors are ready; not_ready if missing; unknown otherwise.

Also populate rawSignals when helpful: mentionedProducts, mentionedQuantities, mentionedDates, tone.

If a field is truly absent, omit it from JSON (do not set null).
`;

      const userPrompt = `
Email subject: ${email.subject}
From: ${email.fromEmail}

Email body:
${email.body}

Conversation summary:
${conversationSummary}

Current lead snapshot (if any, may be null):
${JSON.stringify(currentLead, null, 2)}

${errorContext ? `The previous response did not pass validation:\n${errorContext}\nPlease fix your JSON.` : ""}
`;

      return [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ];
    },
  });

  return {
    ...parsed,
    leadIntent: parsed.leadIntent ?? { contactEmail: email.fromEmail },
  };
}

