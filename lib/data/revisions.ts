import "server-only";
import { randomUUID } from "node:crypto";
import { contentRevisions } from "@/lib/db/schema";
import type { AppDb } from "@/lib/db";

export type RevisionEntityType =
  | "product"
  | "category"
  | "page_section"
  | "promotion"
  | "testimonial"
  | "faq_group"
  | "faq_item"
  | "site_settings";

export async function recordRevision(
  tx: Pick<AppDb, "insert">,
  params: {
    entityType: RevisionEntityType;
    entityId: string;
    action: string;
    version: number;
    snapshot: Record<string, unknown>;
    summary: string;
  }
): Promise<void> {
  await tx.insert(contentRevisions).values({
    id: randomUUID(),
    entityType: params.entityType,
    entityId: params.entityId,
    action: params.action,
    version: params.version,
    snapshot: params.snapshot,
    summary: params.summary.slice(0, 240),
    createdAt: new Date(),
  });
}
