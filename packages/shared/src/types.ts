export type LeadIntent = {
  leadId?: string;
  companyName?: string;
  contactName?: string;
  contactEmail: string;

  productType?: "hoodie" | "tshirt" | "cap" | "other";
  quantity?: number;
  deadlineDate?: string; // ISO date/time string
  city?: string;
  country?: string;
  budgetTier?: "budget" | "standard" | "premium" | "unknown";
  useCase?:
    | "offsite"
    | "onboarding"
    | "conference"
    | "general_swag"
    | "other";
  artworkStatus?: "ready" | "not_ready" | "unknown";

  companySize?: number;
};

export type AnalysisResult = {
  classification: "sales_new" | "support" | "non_fit" | "other";
  leadIntent: LeadIntent;
  rawSignals?: {
    mentionedProducts?: string[];
    mentionedQuantities?: number[];
    mentionedDates?: string[];
    tone?: "neutral" | "urgent" | "complaint" | "informational";
  };
};

export type GapAnalysisResult = {
  action: "compute_quote" | "ask_questions" | "route_support" | "decline_non_fit";
  missingFields: string[];
  shouldAsk: boolean;
  questions: string[];
};

export type PricingResult = {
  currency: "INR";
  unitPriceMin: number;
  unitPriceMax: number;
  totalMin: number;
  totalMax: number;
  components: {
    basePerUnit: number;
    printPerUnit: number;
    rushSurchargePerUnit: number;
  };
  notes: string[];
};

export type PolicyResult = {
  fitStatus: "ok" | "tight" | "no_fit";
  reasons: string[];
  recommendedAction: "proceed" | "clarify" | "decline";
};

export type ScoringResult = {
  score: number;
  priorityBucket: "very_hot" | "hot" | "warm" | "low";
  suggestedSlaHours: number;
};

export type ReplyPlan = {
  sendEmail: boolean;
  subject: string;
  bodyText: string;
  tone: "sales" | "support" | "decline";
};

