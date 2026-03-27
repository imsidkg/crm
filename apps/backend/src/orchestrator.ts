import type { ParsedMail } from "mailparser";
import { createHash } from "crypto";
import { and, desc, eq, like } from "drizzle-orm";

import { db, schema } from "@repo/db";
import type {
  LeadIntent,
  AnalysisResult,
  GapAnalysisResult,
  PricingResult,
  PolicyResult,
  ScoringResult,
  ReplyPlan,
} from "@repo/shared/src/types";

import { runAnalysisAgent, runQuestionAgent, runReplyAgent } from "./llm/index.js";
import {
  pricingEngine,
  policyEngine,
  scoringEngine,
} from "./engines/index.js";
import { companyNameFromEmail } from "./lib/companyFromEmail.js";
import { sendQueuedOutboundEmail } from "./mail/smtpSend.js";

type ConversationContext = {
  leadId: string;
  summaryText: string;
};

// Drizzle types are nominal and can get duplicated across workspace packages.
// Cast operators to `any` so we can safely build queries against `@repo/db`'s schema.
const and_ = and as any;
const desc_ = desc as any;
const eq_ = eq as any;
const like_ = like as any;

function stripHtmlToText(html: string): string {
  // Simple deterministic fallback: remove tags and collapse whitespace.
  return html
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractFirstEmailAddress(value: unknown): string {
  const v = value as any;
  if (!v) return "";
  if (typeof v === "string") return v;

  if (Array.isArray(v)) {
    return extractFirstEmailAddress(v[0]);
  }

  // mailparser can represent addresses in a couple different shapes.
  if (Array.isArray(v.value)) {
    return extractFirstEmailAddress(v.value[0]);
  }

  if (typeof v.address === "string") return v.address;
  if (typeof v.text === "string") return v.text;
  if (typeof v.email === "string") return v.email;
  return "";
}

function computeFallbackMessageId(params: {
  subject: string;
  fromEmail: string;
  receivedAt: Date;
}): string {
  const payload = `${params.fromEmail}|${params.subject}|${params.receivedAt.toISOString()}`;
  const hash = createHash("sha256").update(payload).digest("hex").slice(0, 16);
  return `relaycrm:fallback:${hash}`;
}

function normalizeInReplyTo(
  value: string | string[] | undefined | null,
): string | null {
  if (!value) return null;
  return Array.isArray(value) ? value[0] ?? null : value;
}

function normalizeReferences(
  value: string[] | undefined | null,
): string[] | null {
  if (!value) return null;
  return value.filter(Boolean);
}

function parseReferences(value: string | null): string[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    // If it was stored as a comma-separated string, fall back to that.
    return value
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
}

function serializeReferences(value: string[] | null): string | null {
  if (!value || value.length === 0) return null;
  return JSON.stringify(value);
}

function computeInfoCompleteness(intent: LeadIntent): "low" | "medium" | "high" {
  // Deterministic heuristic based on how many core fields are present.
  let score = 0;
  if (intent.productType) score += 1;
  if (intent.quantity != null) score += 1;
  if (intent.deadlineDate) score += 1;
  if (intent.budgetTier) score += 1;
  if (intent.useCase) score += 1;
  if (intent.artworkStatus) score += 1;
  if (intent.city) score += 1;
  if (intent.country) score += 1;

  if (score >= 7) return "high";
  if (score >= 4) return "medium";
  return "low";
}

function mapLeadIntentToLeadQualification(
  leadId: string,
  intent: LeadIntent,
): Omit<
  typeof schema.leadQualifications.$inferInsert,
  "id"
> {
  const infoCompleteness = computeInfoCompleteness(intent);

  return {
    leadId,
    productType: intent.productType ?? "other",
    quantity: intent.quantity ?? null,
    deadlineDate: intent.deadlineDate ? new Date(intent.deadlineDate) : null,
    city: intent.city ?? null,
    country: intent.country ?? null,
    budgetTier: intent.budgetTier ?? "unknown",
    useCase: intent.useCase ?? "other",
    artworkStatus: intent.artworkStatus ?? "unknown",
    infoCompleteness,
  };
}

function mergeLeadIntent(existing: LeadIntent, updates: LeadIntent): LeadIntent {
  // Field-wise merge: keep existing values when update is undefined.
  const merged: LeadIntent = { ...existing };

  const updateEntries = Object.entries(updates) as Array<[keyof LeadIntent, LeadIntent[keyof LeadIntent]]>;
  for (const [key, value] of updateEntries) {
    if (value === undefined) continue;
    // contactEmail is required by LeadIntent, but this logic keeps it consistent.
    (merged as any)[key] = value;
  }

  // Ensure required field.
  merged.contactEmail = updates.contactEmail || existing.contactEmail;
  return merged;
}

async function findOrCreateLeadForEmail(params: {
  messageId: string | null;
  inReplyTo: string | null;
  references: string[] | null;
  fromEmail: string;
  subject: string;
  receivedAt: Date;
}): Promise<{ leadId: string; isNewLead: boolean; parentEmailId: string | null }> {
  const { inReplyTo, references, fromEmail, subject } = params;

  // 1) Try inReplyTo.
  if (inReplyTo) {
    const parent = await db
      .select({ id: schema.emails.id, leadId: schema.emails.leadId, messageId: schema.emails.messageId })
      .from(schema.emails)
      .where(eq_(schema.emails.messageId as any, inReplyTo) as any)
      .limit(1);

    if (parent[0]) {
      return { leadId: parent[0].leadId, isNewLead: false, parentEmailId: parent[0].id };
    }
  }

  // 2) Try references.
  if (references && references.length > 0) {
    for (const ref of references) {
      const parent = await db
        .select({ id: schema.emails.id, leadId: schema.emails.leadId })
        .from(schema.emails)
        .where(eq_(schema.emails.messageId as any, ref) as any)
        .limit(1);
      if (parent[0]) {
        return { leadId: parent[0].leadId, isNewLead: false, parentEmailId: parent[0].id };
      }
    }
  }

  // 3) Fallback: same sender + similar subject.
  const normalizedSubject = subject.replace(/^(re:|fwd:)\s*/i, "").trim();
  const candidates = await db
    .select({ id: schema.emails.id, leadId: schema.emails.leadId })
    .from(schema.emails)
    .where(
      and_(
        eq_(schema.emails.fromEmail as any, fromEmail),
        like_(schema.emails.subject as any, `%${normalizedSubject}%`),
      ) as any,
    )
    .orderBy(desc_(schema.emails.receivedAt as any) as any)
    .limit(1);

  if (candidates[0]) {
    return { leadId: candidates[0].leadId, isNewLead: false, parentEmailId: candidates[0].id };
  }

  // 4) Create a new lead.
  const insertedLead = await db
    .insert(schema.leads)
    .values({
      status: "new",
      priorityBucket: "warm",
      opportunityType: "one_off",
      contactEmail: fromEmail,
      channel: "email",
      agentStatus: "ok",
    })
    .returning({ id: schema.leads.id });

  const newLeadId = insertedLead[0]?.id;
  if (!newLeadId) {
    throw new Error("findOrCreateLeadForEmail: failed to create new lead");
  }
  return { leadId: newLeadId, isNewLead: true, parentEmailId: null };
}

async function buildConversationContext(leadId: string): Promise<ConversationContext> {
  const recentEmails = await db
    .select({
      id: schema.emails.id,
      subject: schema.emails.subject,
      fromEmail: schema.emails.fromEmail,
      receivedAt: schema.emails.receivedAt,
      bodyText: schema.emails.bodyText,
      direction: schema.emails.direction,
    })
    .from(schema.emails)
    .where(eq_(schema.emails.leadId as any, leadId) as any)
    .orderBy(desc_(schema.emails.receivedAt as any) as any)
    .limit(10);

  const events = await db
    .select({
      type: schema.events.type,
      payload: schema.events.payload,
      createdAt: schema.events.createdAt,
    })
    .from(schema.events)
    .where(eq_(schema.events.leadId as any, leadId) as any)
    .orderBy(desc_(schema.events.createdAt as any) as any)
    .limit(10);

  const leadEmailsOrdered = [...recentEmails].reverse();

  const summaryLines: string[] = [];
  summaryLines.push(`LeadId=${leadId}`);
  if (leadEmailsOrdered.length > 0) {
    const last = leadEmailsOrdered.at(-1);
    if (last) {
      summaryLines.push(`LastEmail: from=${last.fromEmail}, subject=${last.subject}`);
    }
  }

  summaryLines.push("RecentThread:");
  for (const e of leadEmailsOrdered) {
    summaryLines.push(
      `- (${e.direction}) ${e.fromEmail} | ${e.subject} | ${e.bodyText.slice(0, 160).replace(/\s+/g, " ").trim()}`,
    );
  }

  if (events.length > 0) {
    summaryLines.push("RecentEvents:");
    for (const ev of [...events].reverse()) {
      summaryLines.push(`- ${ev.type} @ ${String(ev.createdAt)}`);
    }
  }

  return { leadId, summaryText: summaryLines.join("\n") };
}

async function reconstructExistingLeadIntent(leadId: string): Promise<LeadIntent> {
  const lead = await db
    .select()
    .from(schema.leads)
    .where(eq_(schema.leads.id as any, leadId) as any)
    .limit(1);
  const qual = await db
    .select()
    .from(schema.leadQualifications)
    .where(eq_(schema.leadQualifications.leadId as any, leadId) as any)
    .limit(1);

  const leadRow = lead[0];
  if (!leadRow) {
    // Should not happen if threading succeeded.
    throw new Error(`reconstructExistingLeadIntent: lead not found (${leadId})`);
  }

  const q = qual[0];

  return {
    leadId,
    companyName: leadRow.companyName ?? undefined,
    contactName: leadRow.contactName ?? undefined,
    contactEmail: leadRow.contactEmail,

    productType: q?.productType ?? undefined,
    quantity: q?.quantity ?? undefined,
    deadlineDate: q?.deadlineDate ? new Date(q.deadlineDate).toISOString() : undefined,
    city: q?.city ?? undefined,
    country: q?.country ?? undefined,
    budgetTier: q?.budgetTier ?? undefined,
    useCase: q?.useCase ?? undefined,
    artworkStatus: q?.artworkStatus ?? undefined,
  };
}

function toMs(start: number, end: number): number {
  const diff = end - start;
  return Number.isFinite(diff) ? diff : 0;
}

export async function handleInboundEmail(rawEmail: ParsedMail): Promise<void> {
  const subject = rawEmail.subject?.trim() || "(no subject)";
  const fromEmail = extractFirstEmailAddress(rawEmail.from);
  const toEmailRaw = extractFirstEmailAddress(rawEmail.to);
  const toEmail = toEmailRaw || fromEmail;
  const receivedAt = rawEmail.date ? new Date(rawEmail.date) : new Date();

  if (!fromEmail) {
    throw new Error("handleInboundEmail: fromEmail is required");
  }

  const messageIdRaw = rawEmail.messageId?.trim() ?? null;

  const fallbackMessageId = computeFallbackMessageId({
    subject,
    fromEmail,
    receivedAt,
  });
  const messageId = messageIdRaw ?? fallbackMessageId;

  const inReplyTo = normalizeInReplyTo(rawEmail.inReplyTo as any);
  const references = normalizeReferences(rawEmail.references as any);

  // Idempotency guard.
  const existing = await db
    .select({ id: schema.emails.id })
    .from(schema.emails)
    .where(
      and_(eq_(schema.emails.messageId as any, messageId), eq_(schema.emails.direction as any, "inbound")) as any,
    )
    .limit(1);

  if (existing[0]) {
    return;
  }

  // Extract bodyText.
  const rawBody = rawEmail.text ?? (rawEmail.html ? stripHtmlToText(rawEmail.html) : "");
  const bodyText = rawBody.trim() || "(no body)";

  // Threading.
  let leadId: string | null = null;
  let parentEmailId: string | null = null;
  let isNewLead = false;

  // Track stage for error classification.
  let lastStage: "analysis" | "question" | "reply" | "engine" | "persistence" | "threading" | "unknown" =
    "unknown";

  try {
    const thread = await findOrCreateLeadForEmail({
      messageId,
      inReplyTo,
      references,
      fromEmail,
      subject,
      receivedAt,
    });

    leadId = thread.leadId;
    const leadIdResolved = thread.leadId;
    parentEmailId = thread.parentEmailId;
    const parentEmailIdResolved = thread.parentEmailId;
    isNewLead = thread.isNewLead;

    const context = await buildConversationContext(leadIdResolved);

    const existingLeadIntent = await reconstructExistingLeadIntent(leadIdResolved);

    const analysisInputStart = Date.now();
    lastStage = "analysis";
    const analysisResult: AnalysisResult = await runAnalysisAgent({
      email: { subject, body: bodyText, fromEmail },
      conversationSummary: context.summaryText,
      currentLead: {
        id: leadIdResolved,
        status: "unknown",
        lastKnownIntent: existingLeadIntent,
      },
    });
    const analysisInputDuration = toMs(analysisInputStart, Date.now());

    const mergedLeadIntent = mergeLeadIntent(existingLeadIntent, analysisResult.leadIntent);
    const domainCompany = companyNameFromEmail(fromEmail);
    const llmCompanyName = mergedLeadIntent.companyName?.trim();
    // Prefer org name from the email body (LLM); fall back to domain-derived label for corporate domains only.
    mergedLeadIntent.companyName = llmCompanyName || domainCompany || undefined;

    lastStage = "question";
    const requiredFieldsDescription =
      "product type, quantity, deadline date, budget tier, use case, artwork status, and shipping country/city.";

    const gapAnalysisStart = Date.now();
    const gapAnalysis: GapAnalysisResult = await runQuestionAgent({
      mergedLeadIntent,
      classification: analysisResult.classification,
      conversationSummary: context.summaryText,
      requiredFieldsDescription,
    });
    const gapAnalysisDuration = toMs(gapAnalysisStart, Date.now());

    // Truth engines.
    let pricingResult: PricingResult | null = null;
    let policyResult: PolicyResult | null = null;
    let scoringResult: ScoringResult | null = null;

    if (analysisResult.classification === "sales_new") {
      lastStage = "engine";
      policyResult = policyEngine(mergedLeadIntent);
      scoringResult = scoringEngine(mergedLeadIntent, policyResult, {
        classification: analysisResult.classification,
      });

      if (gapAnalysis.action === "compute_quote" && policyResult.fitStatus !== "no_fit") {
        const pricingStart = Date.now();
        pricingResult = await pricingEngine(mergedLeadIntent);
        void pricingStart;
      }
    }

    lastStage = "reply";
    const replyStart = Date.now();
    const replyPlan: ReplyPlan = await runReplyAgent({
      latestEmail: { subject, body: bodyText, fromEmail },
      conversationSummary: context.summaryText,
      leadIntent: mergedLeadIntent,
      analysisResult,
      gapAnalysis,
      pricingResult,
      policyResult,
      scoringResult,
    });
    const replyDuration = toMs(replyStart, Date.now());

    // Persistence.
    lastStage = "persistence";
    const emailFromEnv = process.env.EMAIL_FROM;

    let pendingOutboundEmailId: string | null = null;

    await db.transaction(async (tx) => {
      // 1) Insert inbound email + event.
      const inboundInsert = await tx
        .insert(schema.emails)
        .values({
          leadId: leadIdResolved,
          direction: "inbound",
          subject,
          bodyText,
          fromEmail,
          toEmail,
          messageId,
          inReplyTo,
          references: serializeReferences(references),
          receivedAt,
          status: "received",
        })
        .returning({ id: schema.emails.id });

      const parentIdForReply = parentEmailIdResolved ?? null;

      await tx.insert(schema.events).values({
        leadId: leadIdResolved,
        type: "email_received",
        payload: {
          fromEmail,
          toEmail,
          subject,
          messageId,
        },
      });

      // 2) Update leads.
      const currentLead = await tx
        .select({ status: schema.leads.status, priorityBucket: schema.leads.priorityBucket, agentStatus: schema.leads.agentStatus })
        .from(schema.leads)
        .where(eq_(schema.leads.id as any, leadIdResolved) as any)
        .limit(1);

      const oldStatus = currentLead[0]?.status ?? "new";

      let newStatus: typeof schema.leads.$inferSelect.status = oldStatus;
      let newPriorityBucket: typeof schema.leads.$inferSelect.priorityBucket =
        scoringResult?.priorityBucket ?? "warm";
      let newAgentStatus: typeof schema.leads.$inferSelect.agentStatus = "ok";
      let newOpportunityType: typeof schema.leads.$inferSelect.opportunityType = "one_off";

      if (analysisResult.classification === "sales_new") {
        if (
          gapAnalysis.action === "compute_quote" &&
          policyResult?.fitStatus &&
          policyResult.fitStatus !== "no_fit" &&
          pricingResult
        ) {
          newStatus = "quoted";
        } else if (gapAnalysis.action === "ask_questions") {
          newStatus = "qualifying";
        } else if (gapAnalysis.action === "decline_non_fit" || policyResult?.fitStatus === "no_fit") {
          newStatus = "not_a_fit";
        } else {
          newStatus = "waiting_on_customer";
        }
      } else if (analysisResult.classification === "support") {
        newOpportunityType = "support_only";
        newStatus = "waiting_on_customer";
      } else {
        // non_fit/other
        newStatus = "not_a_fit";
      }

      await tx
        .update(schema.leads)
        .set({
          status: newStatus,
          priorityBucket: newPriorityBucket,
          agentStatus: newAgentStatus,
          companyName: mergedLeadIntent.companyName ?? null,
          contactName: mergedLeadIntent.contactName ?? null,
          contactEmail: mergedLeadIntent.contactEmail,
          opportunityType: newOpportunityType,
        })
        .where(eq_(schema.leads.id as any, leadIdResolved) as any);

      if (newStatus !== oldStatus) {
        await tx.insert(schema.events).values({
          leadId: leadIdResolved,
          type: "state_transition",
          payload: { from: oldStatus, to: newStatus },
        });
      }

      // 3) Upsert lead_qualifications.
      const existingQual = await tx
        .select({ leadId: schema.leadQualifications.leadId })
        .from(schema.leadQualifications)
        .where(eq_(schema.leadQualifications.leadId as any, leadIdResolved) as any)
        .limit(1);

      const qualValues = mapLeadIntentToLeadQualification(leadIdResolved, mergedLeadIntent);

      if (existingQual[0]) {
        await tx
          .update(schema.leadQualifications)
          .set(qualValues)
          .where(eq_(schema.leadQualifications.leadId as any, leadIdResolved) as any);
      } else {
        await tx.insert(schema.leadQualifications).values(qualValues);
      }

      // 4) Quotes (if present).
      if (pricingResult && policyResult) {
        const fitStatus = policyResult.fitStatus;
        const unitPriceMin = String(pricingResult.unitPriceMin);
        const unitPriceMax = String(pricingResult.unitPriceMax);
        const totalMin = String(pricingResult.totalMin);
        const totalMax = String(pricingResult.totalMax);

        await tx.insert(schema.quotes).values({
          leadId: leadIdResolved,
          currency: "INR",
          unitPriceMin,
          unitPriceMax,
          totalMin,
          totalMax,
          pricingComponents: {
            components: pricingResult.components,
            notes: pricingResult.notes,
          },
          fitStatus,
          validUntil: null,
        });

        await tx.insert(schema.events).values({
          leadId: leadIdResolved,
          type: "price_computed",
          payload: {
            unitPriceMin: pricingResult.unitPriceMin,
            unitPriceMax: pricingResult.unitPriceMax,
            totalMin: pricingResult.totalMin,
            totalMax: pricingResult.totalMax,
          },
        });
      }

      // 5) Policy decision event (if present).
      if (policyResult) {
        await tx.insert(schema.events).values({
          leadId: leadIdResolved,
          type: "policy_decision",
          payload: {
            fitStatus: policyResult.fitStatus,
            reasons: policyResult.reasons,
            recommendedAction: policyResult.recommendedAction,
          },
        });
      }

      // 6) agent_runs snapshots.
      await tx.insert(schema.agentRuns).values({
        leadId: leadIdResolved,
        runType: "analysis",
        inputSnapshot: {
          subject,
          fromEmail,
          conversationSummary: context.summaryText,
        },
        outputSnapshot: analysisResult,
        durationMs: analysisInputDuration,
        error: null,
      });

      await tx.insert(schema.agentRuns).values({
        leadId: leadIdResolved,
        runType: "question",
        inputSnapshot: {
          classification: analysisResult.classification,
          requiredFieldsDescription,
          mergedLeadIntent,
        },
        outputSnapshot: gapAnalysis,
        durationMs: gapAnalysisDuration,
        error: null,
      });

      await tx.insert(schema.agentRuns).values({
        leadId: leadIdResolved,
        runType: "reply",
        inputSnapshot: {
          subject,
          fromEmail,
          conversationSummary: context.summaryText,
        },
        outputSnapshot: replyPlan,
        durationMs: replyDuration,
        error: null,
      });

      // 7) Outbound email record (queued only).
      if (replyPlan.sendEmail && emailFromEnv) {
        const parentInbound = parentIdForReply
          ? await tx
              .select({ messageId: schema.emails.messageId, references: schema.emails.references })
              .from(schema.emails)
              .where(eq_(schema.emails.id as any, parentIdForReply) as any)
              .limit(1)
          : [];

        const parentMessageId = parentInbound[0]?.messageId ?? null;
        const parentReferences = parseReferences(parentInbound[0]?.references ?? null);

        const outboundReferences = parentMessageId
          ? [...parentReferences, parentMessageId].slice(-10)
          : parentReferences.slice(-10);

        const insertedOutbound = await tx
          .insert(schema.emails)
          .values({
            leadId: leadIdResolved,
            direction: "outbound",
            subject: replyPlan.subject,
            bodyText: replyPlan.bodyText,
            fromEmail: emailFromEnv,
            toEmail: mergedLeadIntent.contactEmail,
            messageId: null,
            inReplyTo: parentMessageId,
            references: outboundReferences.length ? JSON.stringify(outboundReferences) : null,
            sentAt: null,
            receivedAt: null,
            status: "pending_send",
          })
          .returning({ id: schema.emails.id });

        pendingOutboundEmailId = insertedOutbound[0]?.id ?? null;
      }
    });

    if (pendingOutboundEmailId) {
      await sendQueuedOutboundEmail(pendingOutboundEmailId).catch((err) => {
        // eslint-disable-next-line no-console
        console.error("Outbound SMTP:", err);
      });
    }
  } catch (err) {
    // Fail-safes: ensure lead exists and mark agent failed; do not create outbound pending_send rows.
    try {
      let safeLeadId = leadId;
      if (!safeLeadId) {
        const inserted = await db
          .insert(schema.leads)
          .values({
            status: "new",
            priorityBucket: "warm",
            opportunityType: "one_off",
            contactEmail: fromEmail,
            channel: "email",
            agentStatus: "agent_failed",
          })
          .returning({ id: schema.leads.id });

        safeLeadId = inserted[0]?.id ?? null;
        if (!safeLeadId) {
          throw new Error("Failed to create a lead for error handling");
        }
      }

      await db.transaction(async (tx) => {
        const errorType =
          lastStage === "engine" ? "engine_error" : "agent_error";

        await tx.insert(schema.events).values({
          leadId: safeLeadId,
          type: errorType,
          payload: {
            message: err instanceof Error ? err.message : String(err),
            stage: lastStage,
          },
        });

        await tx
          .update(schema.leads)
          .set({
            agentStatus: "agent_failed",
            status: "waiting_on_customer",
          })
          .where(eq_(schema.leads.id as any, safeLeadId) as any);
      });
    } catch {
      // Swallow secondary failures: the original error is the most important.
    }
    throw err;
  }
}

