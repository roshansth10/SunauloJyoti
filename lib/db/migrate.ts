import { migrate as migrateNodePg } from "drizzle-orm/node-postgres/migrator";
import { migrate as migratePglite } from "drizzle-orm/pglite/migrator";
import path from "node:path";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import type { PgliteDatabase } from "drizzle-orm/pglite";
import { getDbState } from "./index";
import type * as schema from "./schema";

export async function runMigrations(migrationsFolder?: string): Promise<void> {
  const folder = migrationsFolder ?? path.resolve(process.cwd(), "drizzle");
  const state = getDbState();

  if (state.kind === "pglite") {
    await migratePglite(state.db as PgliteDatabase<typeof schema>, {
      migrationsFolder: folder,
    });
    return;
  }

  await migrateNodePg(state.db as NodePgDatabase<typeof schema>, {
    migrationsFolder: folder,
  });
}
