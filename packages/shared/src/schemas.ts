import { z } from "zod";

/** Maps model output to our enum when it uses aliases (e.g. "sales", "marketing"). */
export function normalizeAnalysisClassification(
  input: unknown,
): "sales_new" | "support" | "non_fit" | "other" {
  if (typeof input !== "string") return "other";
  const s = input.trim().toLowerCase().replace(/[\s-]+/g, "_");
  if (s === "sales_new" || s === "support" || s === "non_fit" || s === "other") {
    return s;
  }
  if (
    s === "sales" ||
    s === "new_sales" ||
    s === "lead" ||
    s === "inquiry" ||
    s === "qualified_lead"
  ) {
    return "sales_new";
  }
  if (s === "nonfit" || s === "not_a_fit") {
    return "non_fit";
  }
  if (
    s === "marketing" ||
    s === "newsletter" ||
    s === "promotional" ||
    s === "promo" ||
    s === "spam"
  ) {
    return "non_fit";
  }
  if (s === "customer_support" || s === "help" || s === "ticket") {
    return "support";
  }
  return "other";
}

/** LLM often returns quantity mentions as strings; normalize to numbers. */
function parseMentionedQuantities(
  input: unknown,
): number[] | undefined {
  if (input === undefined || input === null) return undefined;
  if (!Array.isArray(input)) return undefined;
  const out: number[] = [];
  for (const x of input) {
    if (typeof x === "number" && Number.isFinite(x)) {
      out.push(x);
      continue;
    }
    if (typeof x === "string") {
      const n = Number(x.replace(/,/g, "").trim());
      if (Number.isFinite(n)) out.push(n);
    }
  }
  return out.length > 0 ? out : undefined;
}

export const LeadIntentSchema = z.object({
  leadId: z.string().optional(),
  companyName: z.string().optional(),
  contactName: z.string().optional(),
  contactEmail: z.string().email(),

  productType: z.enum(["hoodie", "tshirt", "cap", "other"]).optional(),
  quantity: z.number().int().positive().optional(),
  deadlineDate: z.string().optional(),
  city: z.string().optional(),
  country: z.string().optional(),
  budgetTier: z.enum(["budget", "standard", "premium", "unknown"]).optional(),
  useCase: z
    .enum(["offsite", "onboarding", "conference", "general_swag", "other"])
    .optional(),
  artworkStatus: z.enum(["ready", "not_ready", "unknown"]).optional(),

  companySize: z.number().int().positive().optional(),
});

export const AnalysisResultSchema = z.object({
  classification: z
    .unknown()
    .transform((v) => normalizeAnalysisClassification(v)),
  /** Model may return null for newsletters / non-sales mail; callers normalize. */
  leadIntent: LeadIntentSchema.nullable(),
  rawSignals: z
    .object({
      mentionedProducts: z.array(z.string()).optional(),
      mentionedQuantities: z
        .unknown()
        .transform((v) => parseMentionedQuantities(v)),
      mentionedDates: z.array(z.string()).optional(),
      tone: z.enum(["neutral", "urgent", "complaint", "informational"]).optional(),
    })
    .optional(),
});

export const GapAnalysisResultSchema = z.object({
  action: z.enum(["compute_quote", "ask_questions", "route_support", "decline_non_fit"]),
  missingFields: z.array(z.string()),
  shouldAsk: z.boolean(),
  questions: z.array(z.string()),
});

export const PricingResultSchema = z.object({
  currency: z.literal("INR"),
  unitPriceMin: z.number(),
  unitPriceMax: z.number(),
  totalMin: z.number(),
  totalMax: z.number(),
  components: z.object({
    basePerUnit: z.number(),
    printPerUnit: z.number(),
    rushSurchargePerUnit: z.number(),
  }),
  notes: z.array(z.string()),
});

export const PolicyResultSchema = z.object({
  fitStatus: z.enum(["ok", "tight", "no_fit"]),
  reasons: z.array(z.string()),
  recommendedAction: z.enum(["proceed", "clarify", "decline"]),
});

export const ScoringResultSchema = z.object({
  score: z.number(),
  priorityBucket: z.enum(["very_hot", "hot", "warm", "low"]),
  suggestedSlaHours: z.number(),
});

export const ReplyPlanSchema = z.object({
  sendEmail: z.boolean(),
  subject: z.string(),
  bodyText: z.string(),
  tone: z.enum(["sales", "support", "decline"]),
});


