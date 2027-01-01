import type { Metadata } from "next";
import { HomePageView } from "@/components/shared/PublicPageViews";
import {
  buildMetadataFromSettings,
  getPublicHomePage,
  getPublicSettings,
} from "@/lib/data/public";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicSettings();
  return buildMetadataFromSettings(settings, "home");
}

export default async function HomePage() {
  const data = await getPublicHomePage();
  return <HomePageView data={data} />;
}
