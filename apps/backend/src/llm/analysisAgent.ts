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
You are an assistant that analyzes inbound emails for a custom-branded apparel vendor.
You MUST respond with JSON ONLY that matches the provided schema.
Classify the email and extract a LeadIntent, without making up numbers or dates.
If some fields are missing, leave them undefined/null in the JSON.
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

