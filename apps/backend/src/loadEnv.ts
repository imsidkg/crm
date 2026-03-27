import { existsSync } from "node:fs";
import path from "node:path";

import { config } from "dotenv";

/**
 * Load `apps/backend/.env` whether the process was started from the repo root,
 * `apps/backend`, or elsewhere.
 */
const cwd = process.cwd();
const candidates = [
  path.join(cwd, "apps", "backend", ".env"),
  path.join(cwd, ".env"),
];

for (const p of candidates) {
  if (existsSync(p)) {
    config({ path: p });
    break;
  }
}
