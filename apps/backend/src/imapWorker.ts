import "./loadEnv.js";
import { startImapWorker } from "./imap/worker.js";

async function main() {
  // eslint-disable-next-line no-console
  console.log("Starting IMAP ingestion worker...");
  await startImapWorker();
}

void main();

