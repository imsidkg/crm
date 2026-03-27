CREATE TYPE "public"."agent_run_type" AS ENUM('analysis', 'question', 'reply');--> statement-breakpoint
CREATE TYPE "public"."agent_status" AS ENUM('ok', 'needs_review', 'agent_failed');--> statement-breakpoint
CREATE TYPE "public"."artwork_status" AS ENUM('ready', 'not_ready', 'unknown');--> statement-breakpoint
CREATE TYPE "public"."budget_tier" AS ENUM('budget', 'standard', 'premium', 'unknown');--> statement-breakpoint
CREATE TYPE "public"."channel" AS ENUM('email');--> statement-breakpoint
CREATE TYPE "public"."quote_currency" AS ENUM('INR');--> statement-breakpoint
CREATE TYPE "public"."email_direction" AS ENUM('inbound', 'outbound');--> statement-breakpoint
CREATE TYPE "public"."email_status" AS ENUM('received', 'pending_send', 'sent', 'send_failed');--> statement-breakpoint
CREATE TYPE "public"."event_type" AS ENUM('email_received', 'email_sent', 'state_transition', 'price_computed', 'policy_decision', 'agent_error', 'engine_error', 'email_send_failed');--> statement-breakpoint
CREATE TYPE "public"."fabric_tier" AS ENUM('budget', 'standard', 'premium');--> statement-breakpoint
CREATE TYPE "public"."fit_status" AS ENUM('ok', 'tight', 'no_fit');--> statement-breakpoint
CREATE TYPE "public"."info_completeness" AS ENUM('low', 'medium', 'high');--> statement-breakpoint
CREATE TYPE "public"."lead_status" AS ENUM('new', 'qualifying', 'quoted', 'waiting_on_customer', 'won', 'lost', 'not_a_fit');--> statement-breakpoint
CREATE TYPE "public"."opportunity_type" AS ENUM('one_off', 'recurring', 'support_only');--> statement-breakpoint
CREATE TYPE "public"."priority_bucket" AS ENUM('very_hot', 'hot', 'warm', 'low');--> statement-breakpoint
CREATE TYPE "public"."product_type" AS ENUM('hoodie', 'tshirt', 'cap', 'other');--> statement-breakpoint
CREATE TYPE "public"."use_case" AS ENUM('offsite', 'onboarding', 'conference', 'general_swag', 'other');--> statement-breakpoint
CREATE TABLE "agent_runs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"lead_id" uuid,
	"run_type" "agent_run_type" NOT NULL,
	"input_snapshot" jsonb NOT NULL,
	"output_snapshot" jsonb NOT NULL,
	"duration_ms" integer NOT NULL,
	"error" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "emails" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"lead_id" uuid NOT NULL,
	"direction" "email_direction" NOT NULL,
	"subject" text NOT NULL,
	"body_text" text NOT NULL,
	"from_email" text NOT NULL,
	"to_email" text NOT NULL,
	"message_id" text,
	"in_reply_to" text,
	"references" text,
	"received_at" timestamp with time zone,
	"sent_at" timestamp with time zone,
	"status" "email_status" NOT NULL,
	CONSTRAINT "emails_message_id_unique" UNIQUE("message_id")
);
--> statement-breakpoint
CREATE TABLE "events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"lead_id" uuid NOT NULL,
	"type" "event_type" NOT NULL,
	"payload" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "lead_qualifications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"lead_id" uuid NOT NULL,
	"product_type" "product_type" NOT NULL,
	"quantity" integer,
	"deadline_date" timestamp with time zone,
	"city" text,
	"country" text,
	"budget_tier" "budget_tier" NOT NULL,
	"use_case" "use_case" NOT NULL,
	"artwork_status" "artwork_status" NOT NULL,
	"info_completeness" "info_completeness" NOT NULL,
	CONSTRAINT "lead_qualifications_lead_id_unique" UNIQUE("lead_id")
);
--> statement-breakpoint
CREATE TABLE "leads" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"status" "lead_status" NOT NULL,
	"priority_bucket" "priority_bucket" NOT NULL,
	"opportunity_type" "opportunity_type" NOT NULL,
	"company_name" text,
	"contact_name" text,
	"contact_email" text NOT NULL,
	"channel" "channel" NOT NULL,
	"last_contacted_at" timestamp with time zone,
	"next_action" text,
	"agent_status" "agent_status" DEFAULT 'ok' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "pricing_rules" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"product_type" "product_type" NOT NULL,
	"min_qty" integer NOT NULL,
	"max_qty" integer NOT NULL,
	"fabric_tier" "fabric_tier" NOT NULL,
	"base_unit_price" numeric NOT NULL,
	"print_locations_included" integer NOT NULL,
	"extra_print_location_surcharge" numeric NOT NULL,
	"rush_multiplier" numeric NOT NULL
);
--> statement-breakpoint
CREATE TABLE "quotes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"lead_id" uuid NOT NULL,
	"currency" "quote_currency" NOT NULL,
	"unit_price_min" numeric NOT NULL,
	"unit_price_max" numeric NOT NULL,
	"total_min" numeric NOT NULL,
	"total_max" numeric NOT NULL,
	"pricing_components" jsonb NOT NULL,
	"fit_status" "fit_status" NOT NULL,
	"valid_until" date
);
--> statement-breakpoint
ALTER TABLE "agent_runs" ADD CONSTRAINT "agent_runs_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "emails" ADD CONSTRAINT "emails_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "events" ADD CONSTRAINT "events_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lead_qualifications" ADD CONSTRAINT "lead_qualifications_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quotes" ADD CONSTRAINT "quotes_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE no action ON UPDATE no action;