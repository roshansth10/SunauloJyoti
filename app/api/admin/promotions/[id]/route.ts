import { type NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { requireAdminApiSession } from "@/lib/auth/session";
import { newArrivalSchema, sharedOfferSchema } from "@/lib/content/schemas";
import { getDb } from "@/lib/db";
import { promotions } from "@/lib/db/schema";
import { recordRevision } from "@/lib/data/revisions";
import { jsonError, jsonOk, readJsonBody } from "@/lib/admin/api-helpers";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApiSession(req);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const db = getDb();
  const [row] = await db.select().from(promotions).where(eq(promotions.id, id)).limit(1);
  if (!row) return jsonError("Promotion not found.", 404);

  return jsonOk({
    item: {
      ...row,
      hasDraftChanges:
        row.status === "draft" ||
        JSON.stringify(row.draftData) !== JSON.stringify(row.publishedData),
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
      publishedAt: row.publishedAt?.toISOString() ?? null,
    },
  });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApiSession(req);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const body = (await readJsonBody(req)) as { version?: number; data?: unknown } | null;
  if (!body || typeof body.version !== "number") {
    return jsonError("Missing version or promotion data.", 400);
  }

  const db = getDb();
  const [existing] = await db.select().from(promotions).where(eq(promotions.id, id)).limit(1);
  if (!existing) return jsonError("Promotion not found.", 404);

  if (existing.version !== body.version) {
    return jsonError("Conflict detected. Reload the latest version before saving.", 409, {
      conflict: true,
    });
  }

  const schema = existing.type === "shared_offer" ? sharedOfferSchema : newArrivalSchema;
  const parsed = schema.safeParse(body.data);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return jsonError(`${first?.path.join(".") || "Offer"}: ${first?.message ?? "Invalid input."}`, 400);
  }

  const now = new Date();
  const linkedProductId =
    existing.type === "new_arrival"
      ? ((parsed.data as { linkedProductId?: string | null }).linkedProductId ?? null)
      : null;

  const updated = await db.transaction(async (tx) => {
    const [row] = await tx
      .update(promotions)
      .set({
        draftData: parsed.data as Record<string, unknown>,
        linkedProductId,
        version: existing.version + 1,
        updatedAt: now,
      })
      .where(eq(promotions.id, id))
      .returning();

    await recordRevision(tx, {
      entityType: "promotion",
      entityId: id,
      action: "save_draft",
      version: row.version,
      snapshot: { draftData: row.draftData },
      summary: `Saved draft promotion "${id}"`,
    });

    return row;
  });

  return jsonOk({
    item: {
      ...updated,
      hasDraftChanges: JSON.stringify(updated.draftData) !== JSON.stringify(updated.publishedData),
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
      publishedAt: updated.publishedAt?.toISOString() ?? null,
    },
  });
}
