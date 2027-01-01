import "dotenv/config";
import dotenv from "dotenv";
import { closeDb } from "../lib/db";
import { runSeed } from "../lib/db/seed";

dotenv.config({ path: ".env.local", override: false });

async function main() {
  console.log("Running idempotent seed import...");
  const result = await runSeed();
  console.log("Seed complete:", result);
  await closeDb();
}

main().catch(async (err) => {
  console.error("Seed failed:", err instanceof Error ? err.message : err);
  await closeDb().catch(() => {});
  process.exit(1);
});
