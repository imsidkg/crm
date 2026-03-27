import { db, schema } from "@repo/db";
import type {
  LeadIntent,
  PricingResult,
  PolicyResult,
  ScoringResult,
} from "@repo/shared/src/types";

function coerceNumber(value: unknown): number {
  if (typeof value === "number") return value;
  if (typeof value === "string") {
    const n = Number(value);
    return Number.isFinite(n) ? n : 0;
  }
  return 0;
}

function parseDeadlineDays(deadlineDate?: string): number | null {
  if (!deadlineDate) return null;
  const d = new Date(deadlineDate);
  if (Number.isNaN(d.getTime())) return null;
  const ms = d.getTime() - Date.now();
  return ms / 86400000;
}

export async function pricingEngine(
  intent: LeadIntent,
): Promise<PricingResult> {
  const productType = intent.productType;
  const quantity = intent.quantity;
  const rawBudgetTier = intent.budgetTier;

  if (!productType || quantity == null) {
    return {
      currency: "INR",
      unitPriceMin: 0,
      unitPriceMax: 0,
      totalMin: 0,
      totalMax: 0,
      components: {
        basePerUnit: 0,
        printPerUnit: 0,
        rushSurchargePerUnit: 0,
      },
      notes: [
        "Missing required fields: productType and/or quantity.",
        `productType=${productType ?? "null"}, quantity=${quantity ?? "null"}`,
      ],
    };
  }

  const fabricTier =
    rawBudgetTier === "unknown" || rawBudgetTier == null
      ? "standard"
      : rawBudgetTier;

  const rules = await db.select().from(schema.pricingRules);

  const candidates = rules.filter((r) => {
    const ruleProductType = r.productType;
    const ruleFabricTier = r.fabricTier;
    const minQty = r.minQty;
    const maxQty = r.maxQty;
    return (
      ruleProductType === productType &&
      ruleFabricTier === fabricTier &&
      minQty <= quantity &&
      quantity <= maxQty
    );
  });

  // Pick the first matching bracket. If nothing matches, choose the closest by bracket distance.
  const chosenRule =
    candidates[0] ??
    rules
      .filter((r) => r.productType === productType && r.fabricTier === fabricTier)
      .sort((a, b) => {
        const aMin = a.minQty;
        const aMax = a.maxQty;
        const bMin = b.minQty;
        const bMax = b.maxQty;

        const aDist = quantity < aMin ? aMin - quantity : quantity > aMax ? quantity - aMax : 0;
        const bDist = quantity < bMin ? bMin - quantity : quantity > bMax ? quantity - bMax : 0;
        return aDist - bDist;
      })[0];

  if (!chosenRule) {
    return {
      currency: "INR",
      unitPriceMin: 0,
      unitPriceMax: 0,
      totalMin: 0,
      totalMax: 0,
      components: {
        basePerUnit: 0,
        printPerUnit: 0,
        rushSurchargePerUnit: 0,
      },
      notes: [
        `No pricing rule found for productType=${productType}, fabricTier=${fabricTier}.`,
      ],
    };
  }

  const basePerUnit = coerceNumber(chosenRule.baseUnitPrice);

  const rushDays = parseDeadlineDays(intent.deadlineDate);
  const isRush = rushDays != null && rushDays <= 7;
  const rushMultiplier = coerceNumber(chosenRule.rushMultiplier);
  const effectiveRushMultiplier = isRush ? rushMultiplier : 1.0;

  // Keep it deterministic but provide a small range so upstream has something to display.
  const bandPct = 0.05;
  const unitPriceMin = basePerUnit * effectiveRushMultiplier * (1 - bandPct);
  const unitPriceMax = basePerUnit * effectiveRushMultiplier * (1 + bandPct);

  const totalMin = unitPriceMin * quantity;
  const totalMax = unitPriceMax * quantity;

  // v1: we don’t have exact print-location count in LeadIntent, so treat print as a fixed component.
  const printPerUnit = 0;
  const rushSurchargePerUnit =
    unitPriceMax - basePerUnit * (1 + bandPct) >= 0
      ? (unitPriceMax - unitPriceMin) / 2
      : (effectiveRushMultiplier - 1) * basePerUnit;

  const notes: string[] = [
    `Matched productType=${productType}, fabricTier=${fabricTier}, qty bracket ${chosenRule.minQty}-${chosenRule.maxQty}.`,
    isRush
      ? `Applied rush multiplier ${effectiveRushMultiplier} for deadline within ${rushDays?.toFixed(1)} days.`
      : "No rush multiplier applied (deadline not within 7 days).",
    "Print-per-unit kept at 0 in Phase 4 (no print-location input in LeadIntent).",
  ];

  return {
    currency: "INR",
    unitPriceMin,
    unitPriceMax,
    totalMin,
    totalMax,
    components: {
      basePerUnit,
      printPerUnit,
      rushSurchargePerUnit,
    },
    notes,
  };
}

export function policyEngine(intent: LeadIntent): PolicyResult {
  const reasons: string[] = [];

  let fitStatus: PolicyResult["fitStatus"] = "ok";
  let recommendedAction: PolicyResult["recommendedAction"] = "proceed";

  const productType = intent.productType;
  const quantity = intent.quantity;

  const moqByType: Record<string, number> = {
    tshirt: 10,
    hoodie: 10,
    cap: 20,
    other: 50,
  };

  if (!productType) {
    reasons.push("Missing productType; cannot verify MOQ.");
    fitStatus = "tight";
    recommendedAction = "clarify";
  } else if (quantity == null) {
    reasons.push("Missing quantity; cannot verify MOQ and pricing feasibility.");
    fitStatus = "tight";
    recommendedAction = "clarify";
  } else {
    const moq = moqByType[productType] ?? moqByType.other ?? 0;
    if (quantity < moq) {
      fitStatus = "no_fit";
      recommendedAction = "decline";
      reasons.push(`Below MOQ for ${productType}s (min ${moq} units).`);
    }
  }

  // Lead time: simple deterministic thresholds.
  const days = parseDeadlineDays(intent.deadlineDate);
  if (fitStatus !== "no_fit") {
    if (days == null) {
      reasons.push("Missing or invalid deadlineDate; cannot assess lead time.");
      fitStatus = "tight";
      recommendedAction = recommendedAction === "decline" ? "decline" : "clarify";
    } else if (days < 2) {
      fitStatus = "no_fit";
      recommendedAction = "decline";
      reasons.push(`Deadline too tight (${days.toFixed(1)} days).`);
    } else if (days < 7) {
      fitStatus = "tight";
      recommendedAction = "clarify";
      reasons.push(`Tight deadline (${days.toFixed(1)} days).`);
    } else if (days < 14) {
      fitStatus = "tight";
      recommendedAction = "clarify";
      reasons.push(`Moderately tight deadline (${days.toFixed(1)} days).`);
    }
  }

  // Geo restriction: keep it minimal/deterministic.
  const country = intent.country;
  const supported = new Set(["IN", "India"]);
  if (fitStatus !== "no_fit") {
    if (!country) {
      reasons.push("Missing country; cannot verify geo eligibility.");
      fitStatus = "tight";
      recommendedAction = "clarify";
    } else if (!supported.has(country)) {
      fitStatus = "no_fit";
      recommendedAction = "decline";
      reasons.push(`Country not supported: ${country}.`);
    }
  }

  // Ensure reasons is non-empty for UI clarity.
  if (reasons.length === 0) {
    reasons.push("Lead passes basic MOQ, lead-time, and geo checks.");
  }

  return { fitStatus, reasons, recommendedAction };
}

export function scoringEngine(
  intent: LeadIntent,
  policy: PolicyResult,
  opts?: {
    classification?: "sales_new" | "support" | "non_fit" | "other";
  },
): ScoringResult {
  const quantity = intent.quantity;
  const companySize = intent.companySize;
  const days = parseDeadlineDays(intent.deadlineDate);

  let score = 0;

  // Quantity bucket
  if (quantity == null) {
    score += 0;
  } else if (quantity < 20) {
    score += 5;
  } else if (quantity < 100) {
    score += 10;
  } else if (quantity < 500) {
    score += 15;
  } else {
    score += 20;
  }

  // Urgency bucket (far deadlines are still valid B2B leads — avoid scoring them as "cold")
  if (days == null) {
    score += 2;
  } else if (days <= 7) {
    score += 15;
  } else if (days <= 14) {
    score += 10;
  } else if (days <= 30) {
    score += 5;
  } else {
    score += 8;
  }

  // Company size
  if (companySize == null) {
    score += 0;
  } else if (companySize < 50) {
    score += 5;
  } else if (companySize <= 250) {
    score += 10;
  } else {
    score += 15;
  }

  // Qualified sales thread with concrete SKU + volume is inherently warmer than generic mail.
  if (
    opts?.classification === "sales_new" &&
    intent.productType &&
    intent.productType !== "other" &&
    quantity != null &&
    quantity >= 10
  ) {
    score += 18;
  } else if (opts?.classification === "sales_new" && quantity != null && quantity >= 50) {
    score += 12;
  }

  // Policy fit adjustments (tight = missing fields, not necessarily a bad lead)
  if (policy.fitStatus === "tight") {
    score -= 2;
  } else if (policy.fitStatus === "no_fit") {
    score = Math.min(score, 5);
  }

  score = Math.max(0, Math.min(100, score));

  let priorityBucket: ScoringResult["priorityBucket"] = "low";
  if (score >= 70) priorityBucket = "very_hot";
  else if (score >= 50) priorityBucket = "hot";
  else if (score >= 30) priorityBucket = "warm";

  const suggestedSlaHours =
    priorityBucket === "very_hot"
      ? 1
      : priorityBucket === "hot"
        ? 4
        : priorityBucket === "warm"
          ? 24
          : 72;

  return {
    score,
    priorityBucket,
    suggestedSlaHours,
  };
}

