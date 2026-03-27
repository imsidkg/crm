import {
  date,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

// Enums
export const leadStatusEnum = pgEnum("lead_status", [
  "new",
  "qualifying",
  "quoted",
  "waiting_on_customer",
  "won",
  "lost",
  "not_a_fit",
]);

export const priorityBucketEnum = pgEnum("priority_bucket", [
  "very_hot",
  "hot",
  "warm",
  "low",
]);

export const opportunityTypeEnum = pgEnum("opportunity_type", [
  "one_off",
  "recurring",
  "support_only",
]);

export const channelEnum = pgEnum("channel", ["email"]);

export const agentStatusEnum = pgEnum("agent_status", [
  "ok",
  "needs_review",
  "agent_failed",
]);

export const productTypeEnum = pgEnum("product_type", [
  "hoodie",
  "tshirt",
  "cap",
  "other",
]);

export const budgetTierEnum = pgEnum("budget_tier", [
  "budget",
  "standard",
  "premium",
  "unknown",
]);

export const useCaseEnum = pgEnum("use_case", [
  "offsite",
  "onboarding",
  "conference",
  "general_swag",
  "other",
]);

export const artworkStatusEnum = pgEnum("artwork_status", [
  "ready",
  "not_ready",
  "unknown",
]);

export const infoCompletenessEnum = pgEnum("info_completeness", [
  "low",
  "medium",
  "high",
]);

export const emailDirectionEnum = pgEnum("email_direction", [
  "inbound",
  "outbound",
]);

export const emailStatusEnum = pgEnum("email_status", [
  "received",
  "pending_send",
  "sent",
  "send_failed",
]);

export const currencyEnum = pgEnum("quote_currency", ["INR"]);

export const fitStatusEnum = pgEnum("fit_status", ["ok", "tight", "no_fit"]);

export const eventTypeEnum = pgEnum("event_type", [
  "email_received",
  "email_sent",
  "state_transition",
  "price_computed",
  "policy_decision",
  "agent_error",
  "engine_error",
  "email_send_failed",
]);

export const agentRunTypeEnum = pgEnum("agent_run_type", [
  "analysis",
  "question",
  "reply",
]);

export const fabricTierEnum = pgEnum("fabric_tier", [
  "budget",
  "standard",
  "premium",
]);

// Tables
export const leads = pgTable("leads", {
  id: uuid("id").default(sql`gen_random_uuid()`).primaryKey(),

  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),

  status: leadStatusEnum("status").notNull(),
  priorityBucket: priorityBucketEnum("priority_bucket").notNull(),
  opportunityType: opportunityTypeEnum("opportunity_type").notNull(),

  companyName: text("company_name"),
  contactName: text("contact_name"),
  contactEmail: text("contact_email").notNull(),

  channel: channelEnum("channel").notNull(),

  lastContactedAt: timestamp("last_contacted_at", { withTimezone: true }),
  nextAction: text("next_action"),

  agentStatus: agentStatusEnum("agent_status")
    .notNull()
    .default("ok"),
});

export const leadQualifications = pgTable(
  "lead_qualifications",
  {
    id: uuid("id").default(sql`gen_random_uuid()`).primaryKey(),

    leadId: uuid("lead_id")
      .notNull()
      .references(() => leads.id)
      .unique(),

    productType: productTypeEnum("product_type").notNull(),
    quantity: integer("quantity"),

    deadlineDate: timestamp("deadline_date", { withTimezone: true }),

    city: text("city"),
    country: text("country"),

    budgetTier: budgetTierEnum("budget_tier").notNull(),
    useCase: useCaseEnum("use_case").notNull(),
    artworkStatus: artworkStatusEnum("artwork_status").notNull(),
    infoCompleteness: infoCompletenessEnum("info_completeness").notNull(),
  },
);

export const emails = pgTable("emails", {
  id: uuid("id").default(sql`gen_random_uuid()`).primaryKey(),

  leadId: uuid("lead_id")
    .notNull()
    .references(() => leads.id),

  direction: emailDirectionEnum("direction").notNull(),

  subject: text("subject").notNull(),
  bodyText: text("body_text").notNull(),
  fromEmail: text("from_email").notNull(),
  toEmail: text("to_email").notNull(),

  messageId: text("message_id").unique(),
  inReplyTo: text("in_reply_to"),
  references: text("references"),

  receivedAt: timestamp("received_at", { withTimezone: true }),
  sentAt: timestamp("sent_at", { withTimezone: true }),

  status: emailStatusEnum("status").notNull(),
});

export const quotes = pgTable("quotes", {
  id: uuid("id").default(sql`gen_random_uuid()`).primaryKey(),

  leadId: uuid("lead_id")
    .notNull()
    .references(() => leads.id),

  currency: currencyEnum("currency").notNull(),

  unitPriceMin: numeric("unit_price_min").notNull(),
  unitPriceMax: numeric("unit_price_max").notNull(),
  totalMin: numeric("total_min").notNull(),
  totalMax: numeric("total_max").notNull(),

  pricingComponents: jsonb("pricing_components").notNull(),

  fitStatus: fitStatusEnum("fit_status").notNull(),
  validUntil: date("valid_until"),
});

export const events = pgTable("events", {
  id: uuid("id").default(sql`gen_random_uuid()`).primaryKey(),

  leadId: uuid("lead_id")
    .notNull()
    .references(() => leads.id),

  type: eventTypeEnum("type").notNull(),
  payload: jsonb("payload").notNull(),

  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const agentRuns = pgTable("agent_runs", {
  id: uuid("id").default(sql`gen_random_uuid()`).primaryKey(),

  leadId: uuid("lead_id").references(() => leads.id),

  runType: agentRunTypeEnum("run_type").notNull(),

  inputSnapshot: jsonb("input_snapshot").notNull(),
  outputSnapshot: jsonb("output_snapshot").notNull(),

  durationMs: integer("duration_ms").notNull(),
  error: text("error"),

  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const pricingRules = pgTable("pricing_rules", {
  id: uuid("id").default(sql`gen_random_uuid()`).primaryKey(),

  productType: productTypeEnum("product_type").notNull(),
  minQty: integer("min_qty").notNull(),
  maxQty: integer("max_qty").notNull(),

  fabricTier: fabricTierEnum("fabric_tier").notNull(),

  baseUnitPrice: numeric("base_unit_price").notNull(),
  printLocationsIncluded: integer("print_locations_included").notNull(),
  extraPrintLocationSurcharge: numeric(
    "extra_print_location_surcharge",
  ).notNull(),
  rushMultiplier: numeric("rush_multiplier").notNull(),
});


