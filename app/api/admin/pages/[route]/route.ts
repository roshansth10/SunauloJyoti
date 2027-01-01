import { and, asc, eq } from "drizzle-orm";
import { type NextRequest } from "next/server";
import { z } from "zod";
import { requireAdminApiSession } from "@/lib/auth/session";
import { validatePageSectionData } from "@/lib/content/schemas";
import { getDb } from "@/lib/db";
import { pageSections } from "@/lib/db/schema";
import { recordRevision } from "@/lib/data/revisions";
import { jsonError, jsonOk, readJsonBody } from "@/lib/admin/api-helpers";

export const dynamic = "force-dynamic";

const patchSectionSchema = z.object({
  sectionId: z.string().trim().min(1),
  version: z.number().int().positive(),
  draftVisible: z.boolean(),
  draftData: z.record(z.string(), z.unknown()),
});

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ route: string }> }
) {
  const auth = await requireAdminApiSession(req);
  if (!auth.ok) return auth.response;

  const { route } = await context.params;
  const db = getDb();
  const rows = await db
    .select()
    .from(pageSections)
    .where(eq(pageSections.pageRoute, route))
    .orderBy(asc(pageSections.displayOrder));

  if (rows.length === 0) {
    return jsonError("Page not found.", 404);
  }

  return jsonOk({
    route,
    sections: rows.map((s) => ({
      ...s,
      hasDraftChanges:
        s.status === "draft" ||
        s.draftVisible !== s.publishedVisible ||
        JSON.stringify(s.draftData) !== JSON.stringify(s.publishedData),
      createdAt: s.createdAt.toISOString(),
      updatedAt: s.updatedAt.toISOString(),
      publishedAt: s.publishedAt?.toISOString() ?? null,
    })),
  });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ route: string }> }
) {
  const auth = await requireAdminApiSession(req);
  if (!auth.ok) return auth.response;

  const { route } = await context.params;
  const body = await readJsonBody(req);
  const parsed = patchSectionSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("Invalid section update payload.", 400);
  }

  const validation = validatePageSectionData(parsed.data.sectionId, parsed.data.draftData);
  if (!validation.ok) {
    return jsonError(validation.error, 400);
  }

  const db = getDb();
  const [existing] = await db
    .select()
    .from(pageSections)
    .where(and(eq(pageSections.id, parsed.data.sectionId), eq(pageSections.pageRoute, route)))
    .limit(1);

  if (!existing) return jsonError("Section not found.", 404);

  if (existing.version !== parsed.data.version) {
    return jsonError(
      "This section was updated in another session. Reload to get the latest version.",
      409,
      { conflict: true, currentVersion: existing.version }
    );
  }

  const now = new Date();
  const updated = await db.transaction(async (tx) => {
    const [row] = await tx
      .update(pageSections)
      .set({
        draftVisible: parsed.data.draftVisible,
        draftData: validation.data,
        version: existing.version + 1,
        updatedAt: now,
      })
      .where(and(eq(pageSections.id, existing.id), eq(pageSections.version, existing.version)))
      .returning();

    if (!row) throw new Error("CONFLICT");

    await recordRevision(tx, {
      entityType: "page_section",
      entityId: row.id,
      action: "save_draft",
      version: row.version,
      snapshot: {
        draftVisible: row.draftVisible,
        draftData: row.draftData,
      },
      summary: `Saved draft for ${row.pageRoute} — ${row.label}`,
    });

    return row;
  });

  return jsonOk({
    section: {
      ...updated,
      hasDraftChanges:
        updated.draftVisible !== updated.publishedVisible ||
        JSON.stringify(updated.draftData) !== JSON.stringify(updated.publishedData),
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
      publishedAt: updated.publishedAt?.toISOString() ?? null,
    },
  });
}
