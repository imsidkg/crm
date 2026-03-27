import type {
  AnalysisResult,
  GapAnalysisResult,
  LeadIntent,
} from "@repo/shared/src/types";
import { GapAnalysisResultSchema } from "@repo/shared/src/schemas";
import { callAgentWithRetry } from "./callAgentWithRetry.js";

export type QuestionAgentInput = {
  mergedLeadIntent: LeadIntent;
  classification: AnalysisResult["classification"];
  conversationSummary: string;
  requiredFieldsDescription: string;
};

export async function runQuestionAgent(
  input: QuestionAgentInput,
): Promise<GapAnalysisResult> {
  const {
    mergedLeadIntent,
    classification,
    conversationSummary,
    requiredFieldsDescription,
  } = input;

  return callAgentWithRetry({
    schema: GapAnalysisResultSchema,
    buildMessages: (errorContext) => {
      const systemPrompt = `
You are an assistant that performs gap analysis on leads for a custom-branded apparel vendor.
Your job is to decide if we can safely compute a quote now, need to ask questions,
should route to support, or decline as non-fit.
You MUST respond with JSON ONLY that matches the schema.
`;

      const userPrompt = `
Classification: ${classification}

Merged LeadIntent to date:
${JSON.stringify(mergedLeadIntent, null, 2)}

Required fields for quoting (described in prose):
${requiredFieldsDescription}

Conversation summary:
${conversationSummary}

Decide:
- action: "compute_quote" | "ask_questions" | "route_support" | "decline_non_fit"
- missingFields: which fields are missing or unclear
- shouldAsk: boolean (whether we should send follow-up questions)
- questions: 2–4 concise, polite questions if ask_questions

${errorContext ? `The previous response did not pass validation:\n${errorContext}\nPlease fix your JSON.` : ""}
`;

      return [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ];
    },
  });
}

