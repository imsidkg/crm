import nodemailer from "nodemailer";
import { eq } from "drizzle-orm";

import { db, schema } from "@repo/db";

const eq_ = eq as any;

function imapHostToSmtp(host: string): string {
  if (host.startsWith("imap.")) return `smtp.${host.slice(5)}`;
  return host;
}

/**
 * Sends a `pending_send` outbound row via SMTP and marks it `sent` (or `send_failed`).
 * Uses `SMTP_*` when set; otherwise falls back to `IMAP_*` for Gmail-style same-account send.
 */
export async function sendQueuedOutboundEmail(emailRowId: string): Promise<void> {
  const rawHost = process.env.SMTP_HOST ?? process.env.IMAP_HOST;
  const host = rawHost ? imapHostToSmtp(rawHost) : "";
  const rawPort = process.env.SMTP_PORT ?? "465";
  const port = Number(rawPort);
  const user = process.env.SMTP_USER ?? process.env.IMAP_USER;
  const pass = process.env.SMTP_PASS ?? process.env.IMAP_PASS;
  const from = process.env.EMAIL_FROM;

  if (!host || !user || !pass || !from) {
    // eslint-disable-next-line no-console
    console.warn(
      "Outbound email queued but not sent. Missing env:",
      [
        !host && "SMTP_HOST or IMAP_HOST",
        !user && "SMTP_USER or IMAP_USER",
        !pass && "SMTP_PASS or IMAP_PASS",
        !from && "EMAIL_FROM",
      ]
        .filter(Boolean)
        .join(", ") || "(unknown)",
      "Tip: ensure apps/backend/.env is loaded (IMAP worker imports loadEnv). EMAIL_FROM must match your mailbox user.",
    );
    return;
  }

  const row = await db
    .select()
    .from(schema.emails)
    .where(eq_(schema.emails.id as any, emailRowId) as any)
    .limit(1);

  const email = row[0];
  if (!email || email.direction !== "outbound" || email.status !== "pending_send") {
    return;
  }

  const usePort = Number.isFinite(port) ? port : 465;
  const secure =
    process.env.SMTP_SECURE === "true" ||
    (process.env.SMTP_SECURE !== "false" && usePort === 465);

  const transporter = nodemailer.createTransport({
    host,
    port: usePort,
    secure,
    auth: { user, pass },
    ...(usePort === 587 ? { requireTLS: true } : {}),
  });

  try {
    const info = await transporter.sendMail({
      from,
      to: email.toEmail,
      subject: email.subject,
      text: email.bodyText,
    });

    const mid =
      typeof info.messageId === "string"
        ? info.messageId.replace(/[<>]/g, "").trim()
        : null;

    await db
      .update(schema.emails)
      .set({
        status: "sent",
        sentAt: new Date(),
        ...(mid ? { messageId: mid } : {}),
      })
      .where(eq_(schema.emails.id as any, emailRowId) as any);

    // eslint-disable-next-line no-console
    console.log(`SMTP: sent outbound id=${emailRowId} to=${email.toEmail}`);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("SMTP send failed:", err);
    await db
      .update(schema.emails)
      .set({ status: "send_failed" })
      .where(eq_(schema.emails.id as any, emailRowId) as any);
  }
}
