import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  real,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import type {
  ContentStatus,
  PlacementKey,
  PlacementOverride,
  ProductData,
  RichTextBlock,
  SimpleStatus,
  SiteSettingsData,
  TestimonialData,
} from "@/lib/content/types";

export const categories = pgTable(
  "categories",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    description: text("description").notNull().default(""),
    displayOrder: integer("display_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("categories_name_unique").on(table.name),
    uniqueIndex("categories_slug_unique").on(table.slug),
  ]
);

export const mediaAssets = pgTable(
  "media_assets",
  {
    id: text("id").primaryKey(),
    storageKey: text("storage_key").notNull(),
    url: text("url").notNull(),
    storageProvider: text("storage_provider")
      .$type<"static_public" | "vercel_blob" | "local_disk">()
      .notNull(),
    kind: text("kind").$type<"image" | "audio" | "video">().notNull(),
    mimeType: text("mime_type").notNull(),
    sizeBytes: integer("size_bytes").notNull(),
    width: integer("width"),
    height: integer("height"),
    altText: text("alt_text").notNull().default(""),
    focalPointX: real("focal_point_x").notNull().default(0.5),
    focalPointY: real("focal_point_y").notNull().default(0.5),
    originalFilename: text("original_filename").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("media_assets_storage_key_unique").on(table.storageKey),
    index("media_assets_kind_idx").on(table.kind),
  ]
);

export const products = pgTable(
  "products",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull(),
    categoryId: text("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "restrict" }),
    publishedCategoryId: text("published_category_id").references(() => categories.id, {
      onDelete: "restrict",
    }),
    status: text("status").$type<ContentStatus>().notNull().default("draft"),
    displayOrder: integer("display_order").notNull().default(0),
    draftData: jsonb("draft_data").$type<ProductData>().notNull(),
    publishedData: jsonb("published_data").$type<ProductData | null>(),
    version: integer("version").notNull().default(1),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    archivedAt: timestamp("archived_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("products_slug_unique").on(table.slug),
    index("products_status_idx").on(table.status),
    index("products_category_idx").on(table.categoryId),
  ]
);

export const productPlacements = pgTable(
  "product_placements",
  {
    id: text("id").primaryKey(),
    placementKey: text("placement_key").$type<PlacementKey>().notNull(),
    productId: text("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    displayOrder: integer("display_order").notNull().default(0),
    isDraftEnabled: boolean("is_draft_enabled").notNull().default(true),
    isPublished: boolean("is_published").notNull().default(false),
    draftOverrides: jsonb("draft_overrides").$type<PlacementOverride | null>(),
    publishedOverrides: jsonb("published_overrides").$type<PlacementOverride | null>(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("product_placements_key_product_unique").on(
      table.placementKey,
      table.productId
    ),
    index("product_placements_key_order_idx").on(
      table.placementKey,
      table.displayOrder
    ),
  ]
);

export const pageSections = pgTable(
  "page_sections",
  {
    id: text("id").primaryKey(),
    pageRoute: text("page_route").notNull(),
    sectionKey: text("section_key").notNull(),
    label: text("label").notNull(),
    displayOrder: integer("display_order").notNull().default(0),
    draftVisible: boolean("draft_visible").notNull().default(true),
    publishedVisible: boolean("published_visible").notNull().default(true),
    draftData: jsonb("draft_data").$type<Record<string, unknown>>().notNull(),
    publishedData: jsonb("published_data").$type<Record<string, unknown> | null>(),
    status: text("status").$type<SimpleStatus>().notNull().default("draft"),
    version: integer("version").notNull().default(1),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("page_sections_route_key_unique").on(
      table.pageRoute,
      table.sectionKey
    ),
    index("page_sections_route_order_idx").on(table.pageRoute, table.displayOrder),
  ]
);

export const promotions = pgTable("promotions", {
  id: text("id").primaryKey(),
  type: text("type").$type<"shared_offer" | "new_arrival">().notNull(),
  linkedProductId: text("linked_product_id").references(() => products.id, {
    onDelete: "set null",
  }),
  draftData: jsonb("draft_data").$type<Record<string, unknown>>().notNull(),
  publishedData: jsonb("published_data").$type<Record<string, unknown> | null>(),
  status: text("status").$type<SimpleStatus>().notNull().default("draft"),
  version: integer("version").notNull().default(1),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const testimonials = pgTable(
  "testimonials",
  {
    id: text("id").primaryKey(),
    isFeatured: boolean("is_featured").notNull().default(false),
    displayOrder: integer("display_order").notNull().default(0),
    status: text("status").$type<ContentStatus>().notNull().default("draft"),
    draftData: jsonb("draft_data").$type<TestimonialData>().notNull(),
    publishedData: jsonb("published_data").$type<TestimonialData | null>(),
    version: integer("version").notNull().default(1),
    archivedAt: timestamp("archived_at", { withTimezone: true }),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("testimonials_status_featured_idx").on(table.status, table.isFeatured),
  ]
);

export const faqGroups = pgTable(
  "faq_groups",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull(),
    displayOrder: integer("display_order").notNull().default(0),
    status: text("status").$type<ContentStatus>().notNull().default("draft"),
    draftTitle: text("draft_title").notNull(),
    publishedTitle: text("published_title"),
    version: integer("version").notNull().default(1),
    archivedAt: timestamp("archived_at", { withTimezone: true }),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("faq_groups_slug_unique").on(table.slug)]
);

export const faqItems = pgTable(
  "faq_items",
  {
    id: text("id").primaryKey(),
    groupId: text("group_id")
      .notNull()
      .references(() => faqGroups.id, { onDelete: "restrict" }),
    displayOrder: integer("display_order").notNull().default(0),
    status: text("status").$type<ContentStatus>().notNull().default("draft"),
    draftQuestion: text("draft_question").notNull(),
    draftBlocks: jsonb("draft_blocks").$type<RichTextBlock[]>().notNull(),
    publishedQuestion: text("published_question"),
    publishedBlocks: jsonb("published_blocks").$type<RichTextBlock[] | null>(),
    version: integer("version").notNull().default(1),
    archivedAt: timestamp("archived_at", { withTimezone: true }),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("faq_items_group_order_idx").on(table.groupId, table.displayOrder),
    index("faq_items_status_idx").on(table.status),
  ]
);

export const siteSettings = pgTable("site_settings", {
  id: text("id").primaryKey(),
  draftData: jsonb("draft_data").$type<SiteSettingsData>().notNull(),
  publishedData: jsonb("published_data").$type<SiteSettingsData | null>(),
  version: integer("version").notNull().default(1),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const contentRevisions = pgTable(
  "content_revisions",
  {
    id: text("id").primaryKey(),
    entityType: text("entity_type").notNull(),
    entityId: text("entity_id").notNull(),
    action: text("action").notNull(),
    version: integer("version").notNull(),
    snapshot: jsonb("snapshot").$type<Record<string, unknown>>().notNull(),
    summary: text("summary").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("content_revisions_entity_idx").on(
      table.entityType,
      table.entityId,
      table.createdAt
    ),
    index("content_revisions_created_idx").on(table.createdAt),
  ]
);

export const adminSessions = pgTable(
  "admin_sessions",
  {
    id: text("id").primaryKey(),
    tokenHash: text("token_hash").notNull(),
    csrfToken: text("csrf_token").notNull(),
    credentialFingerprint: text("credential_fingerprint").notNull(),
    ipHash: text("ip_hash").notNull().default(""),
    userAgent: text("user_agent").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    lastActivityAt: timestamp("last_activity_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    revokedAt: timestamp("revoked_at", { withTimezone: true }),
  },
  (table) => [
    uniqueIndex("admin_sessions_token_hash_unique").on(table.tokenHash),
    index("admin_sessions_expires_idx").on(table.expiresAt),
  ]
);

export const loginRateLimits = pgTable("login_rate_limits", {
  key: text("key").primaryKey(),
  attempts: integer("attempts").notNull().default(0),
  windowStart: timestamp("window_start", { withTimezone: true }).notNull().defaultNow(),
  lockedUntil: timestamp("locked_until", { withTimezone: true }),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});
