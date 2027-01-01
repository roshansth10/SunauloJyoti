import { eq } from "drizzle-orm";
import { type NextRequest } from "next/server";
import { requireAdminApiSession } from "@/lib/auth/session";
import { faqItemSchema } from "@/lib/content/schemas";
import { getDb } from "@/lib/db";
import { faqItems } from "@/lib/db/schema";
import { CACHE_TAGS, revalidatePublicContent } from "@/lib/data/revalidate";
import { recordRevision } from "@/lib/data/revisions";
import { jsonError, jsonOk, readJsonBody } from "@/lib/admin/api-helpers";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApiSession(req);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const body = (await readJsonBody(req)) as { version?: number; data?: unknown } | null;
  if (!body || typeof body.version !== "number") {
    return jsonError("Missing version.", 400);
  }

  const parsed = faqItemSchema.safeParse(body.data);
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Invalid FAQ item.", 400);

  const db = getDb();
  const [existing] = await db.select().from(faqItems).where(eq(faqItems.id, id)).limit(1);
  if (!existing) return jsonError("FAQ item not found.", 404);
  if (existing.version !== body.version) {
    return jsonError("Conflict detected. Reload before saving.", 409, { conflict: true });
  }

  const now = new Date();
  const updated = await db.transaction(async (tx) => {
    const [row] = await tx
      .update(faqItems)
      .set({
        groupId: parsed.data.groupId,
        draftQuestion: parsed.data.question,
        draftBlocks: parsed.data.blocks,
        version: existing.version + 1,
        updatedAt: now,
      })
      .where(eq(faqItems.id, id))
      .returning();

    await recordRevision(tx, {
      entityType: "faq_item",
      entityId: row.id,
      action: "save_draft",
      version: row.version,
      snapshot: { groupId: row.groupId, question: row.draftQuestion, blocks: row.draftBlocks },
      summary: `Saved FAQ draft "${row.draftQuestion.slice(0, 60)}"`,
    });
    return row;
  });

  return jsonOk({ item: updated });
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApiSession(req);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const body = (await readJsonBody(req)) as { action?: string } | null;
  const action = body?.action ?? "publish";

  const db = getDb();
  const [existing] = await db.select().from(faqItems).where(eq(faqItems.id, id)).limit(1);
  if (!existing) return jsonError("FAQ item not found.", 404);

  const now = new Date();
  let updated;
  if (action === "publish") {
    [updated] = await db
      .update(faqItems)
      .set({
        status: "published",
        publishedQuestion: existing.draftQuestion,
        publishedBlocks: existing.draftBlocks,
        publishedAt: now,
        archivedAt: null,
        version: existing.version + 1,
        updatedAt: now,
      })
      .where(eq(faqItems.id, id))
      .returning();
  } else if (action === "unpublish" || action === "restore") {
    [updated] = await db
      .update(faqItems)
      .set({ status: "draft", archivedAt: null, version: existing.version + 1, updatedAt: now })
      .where(eq(faqItems.id, id))
      .returning();
  } else if (action === "archive") {
    [updated] = await db
      .update(faqItems)
      .set({ status: "archived", archivedAt: now, version: existing.version + 1, updatedAt: now })
      .where(eq(faqItems.id, id))
      .returning();
  } else {
    return jsonError("Unknown action.", 400);
  }

  revalidatePublicContent([CACHE_TAGS.faqs, CACHE_TAGS.page("help-faq")], ["/help-faq"]);
  return jsonOk({ item: updated });
}
