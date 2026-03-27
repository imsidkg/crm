import imaps from "imap-simple";
import { simpleParser } from "mailparser";
import type { ParsedMail } from "mailparser";

import { getImapConfig } from "./config.js";
import { getLastCheckedAt, setLastCheckedAt } from "./state.js";
import { handleInboundEmail } from "../orchestrator.js";

const POLL_INTERVAL_MS = 60_000; // 60 seconds
/** After the first poll, use this lookback window so we do not miss mail if the worker was down. */
const INITIAL_LOOKBACK_HOURS = 0.5;

function toImapSinceDateArg(date: Date): string {
  // IMAP expects a string like `Mon, 01 Jan 2024 00:00:00 GMT`.
  return date.toUTCString();
}

function computeSinceBoundary(lastCheckedAt: Date | null): Date {
  if (!lastCheckedAt) {
    // First run: do not ingest historical INBOX mail; only messages arriving after this
    // moment (next polls use lastCheckedAt). Optional backlog via env for testing.
    const backlogHours = Number(process.env.IMAP_INITIAL_LOOKBACK_HOURS ?? "");
    if (Number.isFinite(backlogHours) && backlogHours > 0) {
      return new Date(Date.now() - backlogHours * 60 * 60 * 1000);
    }
    return new Date();
  }
  const lookbackMs = INITIAL_LOOKBACK_HOURS * 60 * 60 * 1000;
  const lookbackBoundary = new Date(Date.now() - lookbackMs);
  return lastCheckedAt > lookbackBoundary ? lastCheckedAt : lookbackBoundary;
}

export async function startImapWorker(): Promise<void> {
  // eslint-disable-next-line no-console
  console.log("IMAP worker: started (poll interval: 60s)");

  // Loop forever (until process exit).
  // Errors inside each iteration are caught and logged so the worker continues.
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

        const lastCheckedAt = getLastCheckedAt();
        const sinceBoundary = computeSinceBoundary(lastCheckedAt);
        if (!lastCheckedAt) {
          const backlog = process.env.IMAP_INITIAL_LOOKBACK_HOURS;
          // eslint-disable-next-line no-console
          console.log(
            `IMAP worker: first poll — ${backlog && Number(backlog) > 0 ? `ingesting backlog up to ${backlog}h` : "only new mail after this run (no inbox backlog)"}`,
          );
        }
        const searchCriteria = ["ALL", ["SINCE", toImapSinceDateArg(sinceBoundary)]];

        const fetchOptions = {
          bodies: [""], // full raw RFC822 body
          markSeen: false,
        };

        // eslint-disable-next-line no-console
        console.log(
          `IMAP worker: searching with criteria=${JSON.stringify(searchCriteria)} markSeen=${fetchOptions.markSeen} (lastCheckedAt=${lastCheckedAt ? lastCheckedAt.toISOString() : "none"}, lookbackHours=${INITIAL_LOOKBACK_HOURS})`,
        );
        // `imap-simple` typings are fairly loose/overloaded; cast to keep the
        // runtime behavior while satisfying TypeScript.
        const messages: any[] = await (connection as any).search(
          searchCriteria,
          fetchOptions,
        );
        // eslint-disable-next-line no-console
        console.log("IMAP worker: search call completed");
        // eslint-disable-next-line no-console
        console.log(
          `IMAP worker: found ${messages.length} message(s) (lastCheckedAt=${lastCheckedAt ? lastCheckedAt.toISOString() : "none"})`,
        );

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

            // Inject a stable Message-ID derived from IMAP UID to guarantee orchestrator idempotency.
            // This avoids reliance on what `mailparser` may or may not extract as `messageId`.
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
          } catch (err) {
            // eslint-disable-next-line no-console
            console.error("Error handling IMAP message:", err);
          }
        }

        setLastCheckedAt(new Date());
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
      // do not throw; wait for next interval
    }

    // eslint-disable-next-line no-console
    console.log(`IMAP worker: sleeping for ${POLL_INTERVAL_MS}ms before next cycle`);
    await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
  }
}

