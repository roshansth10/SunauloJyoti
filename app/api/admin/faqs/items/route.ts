import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { type NextRequest } from "next/server";
import { requireAdminApiSession } from "@/lib/auth/session";
import { faqItemSchema } from "@/lib/content/schemas";
import { getDb } from "@/lib/db";
import { faqItems } from "@/lib/db/schema";
import { recordRevision } from "@/lib/data/revisions";
import { jsonError, jsonOk, readJsonBody } from "@/lib/admin/api-helpers";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const auth = await requireAdminApiSession(req);
  if (!auth.ok) return auth.response;

  const body = await readJsonBody(req);
  const parsed = faqItemSchema.safeParse(body);
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Invalid FAQ item.", 400);

  const db = getDb();
  const existing = await db
    .select({ displayOrder: faqItems.displayOrder })
    .from(faqItems)
    .where(eq(faqItems.groupId, parsed.data.groupId));
  const nextOrder = existing.reduce((m, r) => Math.max(m, r.displayOrder), -1) + 1;
  const now = new Date();
  const id = `faq-${randomUUID().slice(0, 8)}`;

  const created = await db.transaction(async (tx) => {
    const [row] = await tx
      .insert(faqItems)
      .values({
        id,
        groupId: parsed.data.groupId,
        displayOrder: nextOrder,
        status: "draft",
        draftQuestion: parsed.data.question,
        draftBlocks: parsed.data.blocks,
        publishedQuestion: null,
        publishedBlocks: null,
        version: 1,
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    await recordRevision(tx, {
      entityType: "faq_item",
      entityId: row.id,
      action: "create_draft",
      version: 1,
      snapshot: { groupId: row.groupId, question: row.draftQuestion, blocks: row.draftBlocks },
      summary: `Created FAQ draft "${row.draftQuestion.slice(0, 60)}"`,
    });

    return row;
  });

  return jsonOk({ item: created }, 201);
}
