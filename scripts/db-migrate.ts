import "dotenv/config";
import dotenv from "dotenv";
import { closeDb } from "../lib/db";
import { runMigrations } from "../lib/db/migrate";

// Load .env.local if present (Next.js convention)
dotenv.config({ path: ".env.local", override: false });

async function main() {
  console.log("Running database migrations...");
  await runMigrations();
  console.log("Migrations applied successfully.");
  await closeDb();
}

main().catch(async (err) => {
  console.error("Migration failed:", err instanceof Error ? err.message : err);
  await closeDb().catch(() => {});
  process.exit(1);
});
