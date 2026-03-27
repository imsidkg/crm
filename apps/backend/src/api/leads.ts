import type { Request, Response, NextFunction } from "express";
import { Router } from "express";
import type { Router as ExpressRouter } from "express";
import { and, asc, desc, eq, sql } from "drizzle-orm";

import { db, schema } from "@repo/db";

export const leadsRouter: ExpressRouter = Router();

type LeadsListQuery = {
  status?: string;
  priority?: string;
  agent_status?: string;
  page?: string;
  limit?: string;
};

type LeadDetailParams = {
  id: string;
};

// Drizzle types are nominal and can get duplicated across workspace packages.
// Cast operators to `any` for minimal, local query building.
const and_ = and as any;
const asc_ = asc as any;
const desc_ = desc as any;
const eq_ = eq as any;

function parsePositiveInt(value: string | undefined, fallback: number) {
  const n = parseInt(value ?? "", 10);
  if (!Number.isFinite(n) || n < 1) return fallback;
  return n;
}

leadsRouter.get(
  "/",
  async (
    req: Request<unknown, unknown, unknown, LeadsListQuery>,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const {
        status,
        priority,
        agent_status,
        page: pageRaw,
        limit: limitRaw,
      } = req.query;

      const pageNum = parsePositiveInt(pageRaw, 1);
      const limitNum = parsePositiveInt(limitRaw, 20);
      const offset = (pageNum - 1) * limitNum;

      const conditions: any[] = [];
      if (status) conditions.push(eq_(schema.leads.status as any, status));
      if (priority)
        conditions.push(eq_(schema.leads.priorityBucket as any, priority));
      if (agent_status)
        conditions.push(eq_(schema.leads.agentStatus as any, agent_status));

      let query: any = db
        .select({
          id: schema.leads.id,
          companyName: schema.leads.companyName,
          contactName: schema.leads.contactName,
          contactEmail: schema.leads.contactEmail,
          status: schema.leads.status,
          priorityBucket: schema.leads.priorityBucket,
          lastContactedAt: schema.leads.lastContactedAt,
          agentStatus: schema.leads.agentStatus,
        })
        .from(schema.leads);

      if (conditions.length > 0) query = query.where(and_(...conditions));

      const leads = await query
        .orderBy(desc_(schema.leads.createdAt) as any)
        .offset(offset)
        .limit(limitNum);

      let totalQuery: any = db
        .select({ count: sql`count(*)` as any })
        .from(schema.leads);
      if (conditions.length > 0) totalQuery = totalQuery.where(and_(...conditions));
      const totalResult: any = await totalQuery;
      const total = Number(totalResult[0]?.count ?? 0);
      const totalPages = Math.max(Math.ceil(total / limitNum), 1);

      res.json({
        data: leads,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages,
        },
      });
    } catch (err) {
      next(err);
    }
  },
);

leadsRouter.get(
  "/:id",
  async (
    req: Request<LeadDetailParams>,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { id } = req.params;

      const leadRows = await db
        .select()
        .from(schema.leads)
        .where(eq_(schema.leads.id as any, id) as any)
        .limit(1);

      const lead = leadRows[0];
      if (!lead) {
        res.status(404).json({ error: "Lead not found" });
        return;
      }

      const qualificationRows = await db
        .select()
        .from(schema.leadQualifications)
        .where(eq_(schema.leadQualifications.leadId as any, id) as any)
        .limit(1);

      const qualification = qualificationRows[0] ?? null;

      // "Latest" quote: quotes table has no createdAt in current schema,
      // so we use `id` as a stable proxy.
      const quoteRows = await db
        .select()
        .from(schema.quotes)
        .where(eq_(schema.quotes.leadId as any, id) as any)
        .orderBy(desc_(schema.quotes.id) as any)
        .limit(1);

      const latestQuote = quoteRows[0] ?? null;

      const emailRows = await db
        .select()
        .from(schema.emails)
        .where(eq_(schema.emails.leadId as any, id) as any)
        .orderBy(
          asc_(schema.emails.receivedAt) as any,
          asc_(schema.emails.sentAt) as any,
        );

      const eventRows = await db
        .select()
        .from(schema.events)
        .where(eq_(schema.events.leadId as any, id) as any)
        .orderBy(asc_(schema.events.createdAt) as any);

      const agentRunRows = await db
        .select()
        .from(schema.agentRuns)
        .where(eq_(schema.agentRuns.leadId as any, id) as any)
        .orderBy(desc_(schema.agentRuns.createdAt) as any)
        .limit(10);

      res.json({
        lead,
        qualification,
        latestQuote,
        emails: emailRows,
        events: eventRows,
        agentRuns: agentRunRows,
      });
    } catch (err) {
      next(err);
    }
  },
);

