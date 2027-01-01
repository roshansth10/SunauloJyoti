import { randomUUID } from "node:crypto";
import { asc } from "drizzle-orm";
import { type NextRequest } from "next/server";
import { requireAdminApiSession } from "@/lib/auth/session";
import { faqGroupSchema } from "@/lib/content/schemas";
import { getDb } from "@/lib/db";
import { faqGroups, faqItems } from "@/lib/db/schema";
import {
  isPgUniqueViolation,
  jsonError,
  jsonOk,
  readJsonBody,
} from "@/lib/admin/api-helpers";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireAdminApiSession(req);
  if (!auth.ok) return auth.response;

  const db = getDb();
  const [groups, items] = await Promise.all([
    db.select().from(faqGroups).orderBy(asc(faqGroups.displayOrder)),
    db.select().from(faqItems).orderBy(asc(faqItems.displayOrder)),
  ]);

  return jsonOk({
    groups: groups.map((g) => ({
      ...g,
      createdAt: g.createdAt.toISOString(),
      updatedAt: g.updatedAt.toISOString(),
      publishedAt: g.publishedAt?.toISOString() ?? null,
      archivedAt: g.archivedAt?.toISOString() ?? null,
      items: items
        .filter((i) => i.groupId === g.id)
        .map((i) => ({
          ...i,
          hasDraftChanges:
            i.status === "published" &&
            (i.draftQuestion !== i.publishedQuestion ||
              JSON.stringify(i.draftBlocks) !== JSON.stringify(i.publishedBlocks)),
          createdAt: i.createdAt.toISOString(),
          updatedAt: i.updatedAt.toISOString(),
          publishedAt: i.publishedAt?.toISOString() ?? null,
          archivedAt: i.archivedAt?.toISOString() ?? null,
        })),
    })),
  });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApiSession(req);
  if (!auth.ok) return auth.response;

  const body = await readJsonBody(req);
  const parsed = faqGroupSchema.safeParse(body);
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Invalid group.", 400);

  const db = getDb();
  const existing = await db.select({ displayOrder: faqGroups.displayOrder }).from(faqGroups);
  const nextOrder = existing.reduce((m, r) => Math.max(m, r.displayOrder), -1) + 1;
  const now = new Date();
  const id = `faq-group-${randomUUID().slice(0, 8)}`;

  try {
    const [created] = await db
      .insert(faqGroups)
      .values({
        id,
        slug: parsed.data.slug,
        displayOrder: nextOrder,
        status: "published",
        draftTitle: parsed.data.title,
        publishedTitle: parsed.data.title,
        version: 1,
        publishedAt: now,
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    return jsonOk({ group: { ...created, items: [] } }, 201);
  } catch (err) {
    if (isPgUniqueViolation(err)) return jsonError("Slug already in use.", 409);
    return jsonError("Failed to create group.", 500);
  }
}
