/**
 * One-off: send any emails still in `pending_send` (e.g. after fixing SMTP env).
 * Usage: pnpm --filter server exec tsx src/resendPendingOutbound.ts
 */
import "./loadEnv.js";
import { eq } from "drizzle-orm";

import { db, schema } from "@repo/db";
import { sendQueuedOutboundEmail } from "./mail/smtpSend.js";

const eq_ = eq as any;

async function main() {
  const rows = await db
    .select({ id: schema.emails.id })
    .from(schema.emails)
    .where(eq_(schema.emails.status as any, "pending_send") as any);

  if (rows.length === 0) {
    // eslint-disable-next-line no-console
    console.log("No pending_send outbound emails.");
    return;
  }

  // eslint-disable-next-line no-console
  console.log(`Found ${rows.length} pending_send — sending via SMTP...`);

  for (const r of rows) {
    await sendQueuedOutboundEmail(r.id).catch((err) => {
      // eslint-disable-next-line no-console
      console.error(`id=${r.id}:`, err);
    });
  }
}

void main();
