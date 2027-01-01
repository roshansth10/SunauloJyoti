import type { Metadata } from "next";
import { ProductsPageView } from "@/components/shared/PublicPageViews";
import {
  buildMetadataFromSettings,
  getPublicProductsPage,
  getPublicSettings,
} from "@/lib/data/public";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicSettings();
  return buildMetadataFromSettings(settings, "products");
}

export default async function ProductsPage() {
  const data = await getPublicProductsPage();
  return <ProductsPageView data={data} />;
}
