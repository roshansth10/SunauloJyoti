import { eq } from "drizzle-orm";
import { type NextRequest } from "next/server";
import { requireAdminApiSession } from "@/lib/auth/session";
import { siteSettingsSchema } from "@/lib/content/schemas";
import { normalizeWhatsAppDigits } from "@/lib/content/links";
import { getDb } from "@/lib/db";
import { siteSettings } from "@/lib/db/schema";
import { recordRevision } from "@/lib/data/revisions";
import { jsonError, jsonOk, readJsonBody } from "@/lib/admin/api-helpers";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireAdminApiSession(req);
  if (!auth.ok) return auth.response;

  const db = getDb();
  const [row] = await db
    .select()
    .from(siteSettings)
    .where(eq(siteSettings.id, "global"))
    .limit(1);
  if (!row) return jsonError("Settings not seeded.", 404);

  return jsonOk({
    settings: {
      ...row,
      hasDraftChanges:
        JSON.stringify(row.draftData) !== JSON.stringify(row.publishedData),
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
      publishedAt: row.publishedAt?.toISOString() ?? null,
    },
  });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdminApiSession(req);
  if (!auth.ok) return auth.response;

  const body = (await readJsonBody(req)) as { version?: number; data?: unknown } | null;
  if (!body || typeof body.version !== "number") {
    return jsonError("Missing version.", 400);
  }

  const parsed = siteSettingsSchema.safeParse(body.data);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return jsonError(`${first?.path.join(".") || "Settings"}: ${first?.message ?? "Invalid input."}`, 400);
  }

  const normalized = {
    ...parsed.data,
    whatsappDigits: normalizeWhatsAppDigits(parsed.data.whatsappDigits),
  };

  const db = getDb();
  const [existing] = await db
    .select()
    .from(siteSettings)
    .where(eq(siteSettings.id, "global"))
    .limit(1);
  if (!existing) return jsonError("Settings not found.", 404);
  if (existing.version !== body.version) {
    return jsonError("Settings were changed in another session. Reload before saving.", 409, {
      conflict: true,
    });
  }

  const now = new Date();
  const updated = await db.transaction(async (tx) => {
    const [row] = await tx
      .update(siteSettings)
      .set({
        draftData: normalized,
        version: existing.version + 1,
        updatedAt: now,
      })
      .where(eq(siteSettings.id, "global"))
      .returning();

    await recordRevision(tx, {
      entityType: "site_settings",
      entityId: "global",
      action: "save_draft",
      version: row.version,
      snapshot: { draftData: row.draftData },
      summary: "Saved draft global site settings",
    });

    return row;
  });

  return jsonOk({
    settings: {
      ...updated,
      hasDraftChanges:
        JSON.stringify(updated.draftData) !== JSON.stringify(updated.publishedData),
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
      publishedAt: updated.publishedAt?.toISOString() ?? null,
    },
  });
}
