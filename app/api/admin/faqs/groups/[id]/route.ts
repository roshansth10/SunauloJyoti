import { eq } from "drizzle-orm";
import { type NextRequest } from "next/server";
import { requireAdminApiSession } from "@/lib/auth/session";
import { faqGroupSchema } from "@/lib/content/schemas";
import { getDb } from "@/lib/db";
import { faqGroups, faqItems } from "@/lib/db/schema";
import { CACHE_TAGS, revalidatePublicContent } from "@/lib/data/revalidate";
import { jsonError, jsonOk, readJsonBody } from "@/lib/admin/api-helpers";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApiSession(req);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const body = await readJsonBody(req);
  const parsed = faqGroupSchema.safeParse(body);
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Invalid group.", 400);

  const db = getDb();
  const now = new Date();
  const [updated] = await db
    .update(faqGroups)
    .set({
      draftTitle: parsed.data.title,
      publishedTitle: parsed.data.title,
      slug: parsed.data.slug,
      status: "published",
      publishedAt: now,
      updatedAt: now,
    })
    .where(eq(faqGroups.id, id))
    .returning();

  if (!updated) return jsonError("Group not found.", 404);
  revalidatePublicContent([CACHE_TAGS.faqs, CACHE_TAGS.page("help-faq")], ["/help-faq"]);
  return jsonOk({ group: updated });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApiSession(req);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const db = getDb();
  const items = await db.select({ id: faqItems.id }).from(faqItems).where(eq(faqItems.groupId, id));
  if (items.length > 0) {
    return jsonError("Remove or move all questions out of this group before deleting it.", 409);
  }
  await db.delete(faqGroups).where(eq(faqGroups.id, id));
  revalidatePublicContent([CACHE_TAGS.faqs, CACHE_TAGS.page("help-faq")], ["/help-faq"]);
  return jsonOk({ ok: true });
}
