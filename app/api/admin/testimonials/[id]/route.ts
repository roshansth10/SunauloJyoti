import { eq } from "drizzle-orm";
import { type NextRequest } from "next/server";
import { requireAdminApiSession } from "@/lib/auth/session";
import { testimonialDataSchema } from "@/lib/content/schemas";
import { getDb } from "@/lib/db";
import { testimonials } from "@/lib/db/schema";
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
  const body = (await readJsonBody(req)) as {
    version?: number;
    isFeatured?: boolean;
    data?: unknown;
  } | null;

  if (!body || typeof body.version !== "number") {
    return jsonError("Missing version.", 400);
  }

  const parsed = testimonialDataSchema.safeParse(body.data);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Invalid testimonial.", 400);
  }

  const db = getDb();
  const [existing] = await db.select().from(testimonials).where(eq(testimonials.id, id)).limit(1);
  if (!existing) return jsonError("Testimonial not found.", 404);
  if (existing.version !== body.version) {
    return jsonError("Conflict detected. Reload before saving.", 409, { conflict: true });
  }

  const now = new Date();
  const updated = await db.transaction(async (tx) => {
    const [row] = await tx
      .update(testimonials)
      .set({
        isFeatured: body.isFeatured ?? existing.isFeatured,
        draftData: {
          name: parsed.data.name,
          location: parsed.data.location,
          avatarUrl: parsed.data.avatarUrl ?? null,
          rating: parsed.data.rating,
          quote: parsed.data.quote,
          date: parsed.data.date ?? null,
        },
        version: existing.version + 1,
        updatedAt: now,
      })
      .where(eq(testimonials.id, id))
      .returning();

    await recordRevision(tx, {
      entityType: "testimonial",
      entityId: id,
      action: "save_draft",
      version: row.version,
      snapshot: { isFeatured: row.isFeatured, data: row.draftData },
      summary: `Saved testimonial draft for "${row.draftData.name}"`,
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
  const [existing] = await db.select().from(testimonials).where(eq(testimonials.id, id)).limit(1);
  if (!existing) return jsonError("Testimonial not found.", 404);

  const now = new Date();
  const updated = await db.transaction(async (tx) => {
    if (action === "publish") {
      if (existing.isFeatured) {
        // Ensure only one published featured quote stays active
        await tx
          .update(testimonials)
          .set({ isFeatured: false, updatedAt: now })
          .where(eq(testimonials.isFeatured, true));
      }
      const [row] = await tx
        .update(testimonials)
        .set({
          isFeatured: existing.isFeatured,
          status: "published",
          publishedData: existing.draftData,
          publishedAt: now,
          archivedAt: null,
          version: existing.version + 1,
          updatedAt: now,
        })
        .where(eq(testimonials.id, id))
        .returning();
      return row;
    }

    if (action === "unpublish") {
      const [row] = await tx
        .update(testimonials)
        .set({ status: "draft", version: existing.version + 1, updatedAt: now })
        .where(eq(testimonials.id, id))
        .returning();
      return row;
    }

    if (action === "archive") {
      const [row] = await tx
        .update(testimonials)
        .set({
          status: "archived",
          archivedAt: now,
          version: existing.version + 1,
          updatedAt: now,
        })
        .where(eq(testimonials.id, id))
        .returning();
      return row;
    }

    if (action === "restore") {
      const [row] = await tx
        .update(testimonials)
        .set({
          status: "draft",
          archivedAt: null,
          version: existing.version + 1,
          updatedAt: now,
        })
        .where(eq(testimonials.id, id))
        .returning();
      return row;
    }

    return null;
  });

  if (!updated) return jsonError("Unknown action.", 400);

  revalidatePublicContent([CACHE_TAGS.testimonials, CACHE_TAGS.page("testimonials")], ["/testimonials"]);
  return jsonOk({ item: updated });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApiSession(req);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const db = getDb();
  const [existing] = await db.select().from(testimonials).where(eq(testimonials.id, id)).limit(1);
  if (!existing) return jsonError("Testimonial not found.", 404);
  if (existing.status !== "archived") {
    return jsonError("Archive this testimonial before deleting permanently.", 400);
  }
  await db.delete(testimonials).where(eq(testimonials.id, id));
  return jsonOk({ ok: true });
}
