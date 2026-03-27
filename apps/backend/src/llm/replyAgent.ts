import type {
  AnalysisResult,
  GapAnalysisResult,
  LeadIntent,
  PricingResult,
  PolicyResult,
  ReplyPlan,
  ScoringResult,
} from "@repo/shared/src/types";
import { ReplyPlanSchema } from "@repo/shared/src/schemas";
import { callAgentWithRetry } from "./callAgentWithRetry.js";

export type ReplyAgentInput = {
  latestEmail: {
    subject: string;
    body: string;
    fromEmail: string;
  };
  conversationSummary: string;

  leadIntent: LeadIntent;
  analysisResult: AnalysisResult;
  gapAnalysis: GapAnalysisResult;

  pricingResult: PricingResult | null;
  policyResult: PolicyResult | null;
  scoringResult: ScoringResult | null;
};

export async function runReplyAgent(
  input: ReplyAgentInput,
): Promise<ReplyPlan> {
  const {
    latestEmail,
    conversationSummary,
    leadIntent,
    analysisResult,
    gapAnalysis,
    pricingResult,
    policyResult,
    scoringResult,
  } = input;

  return callAgentWithRetry({
    schema: ReplyPlanSchema,
    buildMessages: (errorContext) => {
      const systemPrompt = `
You are an email agent for a custom-branded apparel vendor.
You write concise, polite, and clear emails.
You MUST NOT invent any numeric values (prices, quantities, dates).
If pricingResult is null, do not mention specific prices.
If policyResult indicates no_fit, you must decline politely.
You MUST respond with JSON ONLY that matches the ReplyPlan schema.
`;

      const userPrompt = `
Latest inbound email:
Subject: ${latestEmail.subject}
From: ${latestEmail.fromEmail}

Body:
${latestEmail.body}

Conversation summary:
${conversationSummary}

LeadIntent:
${JSON.stringify(leadIntent, null, 2)}

AnalysisResult:
${JSON.stringify(analysisResult, null, 2)}

GapAnalysisResult:
${JSON.stringify(gapAnalysis, null, 2)}

PricingResult (may be null):
${JSON.stringify(pricingResult, null, 2)}

PolicyResult (may be null):
${JSON.stringify(policyResult, null, 2)}

ScoringResult (may be null):
${JSON.stringify(scoringResult, null, 2)}

Your job:
- Set sendEmail to **true** whenever the customer should receive this reply (follow-up questions, quote summary, next steps, or acknowledgment of their RFQ). Set sendEmail to **false** only when no human reply is appropriate (e.g. obvious newsletter with no sales action).
- Choose a clear subject line.
- Write bodyText as a complete email body (but do NOT include JSON or markdown).
- Tone:
  - "sales" for new quotes and follow-ups.
  - "support" for support threads.
  - "decline" for non-fits.

Remember:
- NEVER invent numeric values. Use only what is provided in PricingResult or existing emails.
- If information is missing and gapAnalysis.action is "ask_questions", focus on asking those questions clearly.

${errorContext ? `The previous response did not pass validation:\n${errorContext}\nPlease fix your JSON.` : ""}
`;

      return [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ];
    },
  });
}

