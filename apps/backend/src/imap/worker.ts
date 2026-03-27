import imaps from "imap-simple";
import { simpleParser } from "mailparser";
import type { ParsedMail } from "mailparser";

import { getImapConfig } from "./config.js";
import { handleInboundEmail } from "../orchestrator.js";

const POLL_INTERVAL_MS = 60_000;

function toImapSinceDateArg(date: Date): string {
  return date.toUTCString();
}

/** UNSEEN + internal date within the last N hours (default 48). Ignores ancient unread backlog. */
function getUnseenSearchCriteria(): unknown[] {
  const raw = process.env.IMAP_UNSEEN_MAX_AGE_HOURS ?? "48";
  const hours = Number(raw);
  const h = Number.isFinite(hours) && hours > 0 ? hours : 48;
  const since = new Date(Date.now() - h * 60 * 60 * 1000);
  return ["UNSEEN", ["SINCE", toImapSinceDateArg(since)]];
}

function maxUnseenPerPoll(): number {
  const raw = process.env.IMAP_UNSEEN_MAX_PER_POLL ?? "25";
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 25;
}

export async function startImapWorker(): Promise<void> {
  const ageH = process.env.IMAP_UNSEEN_MAX_AGE_HOURS ?? "48";
  const maxP = process.env.IMAP_UNSEEN_MAX_PER_POLL ?? "25";
  // eslint-disable-next-line no-console
  console.log(
    `IMAP worker: started (poll ${POLL_INTERVAL_MS}ms, UNSEEN + SINCE last ${ageH}h, max ${maxP} newest/poll)`,
  );

  // eslint-disable-next-line no-constant-condition
  while (true) {
    const cycleStartedAt = Date.now();
    const cycleStartedIso = new Date(cycleStartedAt).toISOString();
    try {
      // eslint-disable-next-line no-console
      console.log(`IMAP worker: starting poll cycle at ${cycleStartedIso}`);

      const config = getImapConfig();
      const connection = await imaps.connect(config);
      // eslint-disable-next-line no-console
      console.log(`IMAP worker: connected to ${config.imap.host}:${config.imap.port}`);

      try {
        // eslint-disable-next-line no-console
        console.log('IMAP worker: opening mailbox "INBOX"...');
        await connection.openBox("INBOX");
        // eslint-disable-next-line no-console
        console.log('IMAP worker: mailbox "INBOX" opened successfully');

        const searchCriteria = getUnseenSearchCriteria();

        const fetchOptions = {
          bodies: [""],
          markSeen: false,
        };

        // eslint-disable-next-line no-console
        console.log(
          `IMAP worker: search UNSEEN+SINCE markSeen=${fetchOptions.markSeen} criteria=${JSON.stringify(searchCriteria)}`,
        );

        const rawMessages: any[] = await (connection as any).search(
          searchCriteria,
          fetchOptions,
        );
        // eslint-disable-next-line no-console
        console.log("IMAP worker: search call completed");

        const sorted = [...rawMessages].sort((a, b) => {
          const da =
            a.attributes?.date instanceof Date
              ? a.attributes.date.getTime()
              : 0;
          const db =
            b.attributes?.date instanceof Date
              ? b.attributes.date.getTime()
              : 0;
          return db - da;
        });

        const limit = maxUnseenPerPoll();
        const messages = sorted.slice(0, limit);
        if (sorted.length > messages.length) {
          // eslint-disable-next-line no-console
          console.log(
            `IMAP worker: ${sorted.length} unread in window — processing ${messages.length} newest only`,
          );
        } else {
          // eslint-disable-next-line no-console
          console.log(
            `IMAP worker: found ${messages.length} unread message(s) (newest first)`,
          );
        }

        let processedCount = 0;

        for (const message of messages) {
          try {
            const uid: string | undefined = message.attributes?.uid
              ? String(message.attributes.uid)
              : undefined;

            const rawPart = message.parts.find((p: any) => p.which === "") as
              | { body: string }
              | undefined;
            if (!rawPart?.body) {
              // eslint-disable-next-line no-console
              console.warn(`IMAP worker: skipping UID=${uid ?? "unknown"} (missing raw RFC822 body)`);
              continue;
            }

            const injectedMessageId =
              uid ? `Message-ID: <${uid}@imap>\r\n` : "";

            const mail: ParsedMail = await simpleParser(
              `${injectedMessageId}${rawPart.body}`,
            );

            const fromText = mail.from?.text ?? "unknown-from";
            const subjectText = mail.subject ?? "(no subject)";
            // eslint-disable-next-line no-console
            console.log(
              `IMAP worker: processing UID=${uid ?? "unknown"} from="${fromText}" subject="${subjectText}"`,
            );

            await handleInboundEmail(mail);
            processedCount += 1;
            // eslint-disable-next-line no-console
            console.log(
              `IMAP worker: ingested UID=${uid ?? "unknown"} messageId=${mail.messageId ?? "<injected-or-missing>"}`,
            );

            if (uid != null) {
              await (connection as any).addFlags(uid, "\\Seen");
              // eslint-disable-next-line no-console
              console.log(`IMAP worker: marked UID=${uid} as \\Seen`);
            }
          } catch (err) {
            // eslint-disable-next-line no-console
            console.error("Error handling IMAP message:", err);
          }
        }

        // eslint-disable-next-line no-console
        console.log(
          `IMAP worker: cycle complete (processed=${processedCount}, elapsedMs=${Date.now() - cycleStartedAt})`,
        );
      } finally {
        await connection.end();
        // eslint-disable-next-line no-console
        console.log("IMAP worker: connection closed");
      }
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error("IMAP worker error:", err);
    }

    // eslint-disable-next-line no-console
    console.log(`IMAP worker: sleeping for ${POLL_INTERVAL_MS}ms before next cycle`);
    await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
  }
}
