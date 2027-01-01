import type { Metadata } from "next";
import { AboutPageView } from "@/components/shared/PublicPageViews";
import {
  buildMetadataFromSettings,
  getPublicAboutPage,
  getPublicSettings,
} from "@/lib/data/public";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicSettings();
  return buildMetadataFromSettings(settings, "about");
}

export default async function AboutPage() {
  const data = await getPublicAboutPage();
  return <AboutPageView data={data} />;
}
