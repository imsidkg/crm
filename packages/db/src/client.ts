import "dotenv/config";
import { drizzle } from "drizzle-orm/neon-serverless";
import { Pool } from "@neondatabase/serverless";
import * as schema from "./schema.js";

const connectionString = process.env.NEON_DATABASE_URL ?? process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("NEON_DATABASE_URL or DATABASE_URL must be set");
}

// Use Pool-based neon-serverless driver to support DB transactions.
const pool = new Pool({ connectionString });
export const db = drizzle(pool, { schema });
export type DbClient = typeof db;

