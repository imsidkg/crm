import { z } from "zod";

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
  classification: z.enum(["sales_new", "support", "non_fit", "other"]),
  /** Model may return null for newsletters / non-sales mail; callers normalize. */
  leadIntent: LeadIntentSchema.nullable(),
  rawSignals: z
    .object({
      mentionedProducts: z.array(z.string()).optional(),
      mentionedQuantities: z.array(z.number()).optional(),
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


