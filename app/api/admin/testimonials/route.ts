import { randomUUID } from "node:crypto";
import { asc, eq } from "drizzle-orm";
import { type NextRequest } from "next/server";
import { requireAdminApiSession } from "@/lib/auth/session";
import { testimonialDataSchema } from "@/lib/content/schemas";
import { getDb } from "@/lib/db";
import { testimonials } from "@/lib/db/schema";
import { recordRevision } from "@/lib/data/revisions";
import { jsonError, jsonOk, readJsonBody } from "@/lib/admin/api-helpers";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireAdminApiSession(req);
  if (!auth.ok) return auth.response;

  const db = getDb();
  const rows = await db.select().from(testimonials).orderBy(asc(testimonials.displayOrder));
  return jsonOk({
    items: rows.map((r) => ({
      ...r,
      hasDraftChanges:
        r.status === "published" &&
        JSON.stringify(r.draftData) !== JSON.stringify(r.publishedData),
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
      publishedAt: r.publishedAt?.toISOString() ?? null,
      archivedAt: r.archivedAt?.toISOString() ?? null,
    })),
  });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApiSession(req);
  if (!auth.ok) return auth.response;

  const body = (await readJsonBody(req)) as { isFeatured?: boolean; data?: unknown } | null;
  const parsed = testimonialDataSchema.safeParse(body?.data);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Invalid testimonial.", 400);
  }

  const db = getDb();
  const isFeatured = Boolean(body?.isFeatured);
  const existing = await db.select({ displayOrder: testimonials.displayOrder }).from(testimonials);
  const nextOrder = existing.reduce((m, r) => Math.max(m, r.displayOrder), -1) + 1;
  const now = new Date();
  const id = `test-${randomUUID().slice(0, 8)}`;

  const created = await db.transaction(async (tx) => {
    const [row] = await tx
      .insert(testimonials)
      .values({
        id,
        isFeatured,
        displayOrder: nextOrder,
        status: "draft",
        draftData: {
          name: parsed.data.name,
          location: parsed.data.location,
          avatarUrl: parsed.data.avatarUrl ?? null,
          rating: parsed.data.rating,
          quote: parsed.data.quote,
          date: parsed.data.date ?? null,
        },
        publishedData: null,
        version: 1,
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    await recordRevision(tx, {
      entityType: "testimonial",
      entityId: row.id,
      action: "create_draft",
      version: 1,
      snapshot: { isFeatured: row.isFeatured, data: row.draftData },
      summary: `Created testimonial draft from "${row.draftData.name}"`,
    });

    return row;
  });

  return jsonOk({ item: created }, 201);
}
