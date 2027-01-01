import type { Metadata } from "next";
import { HelpFaqPageView } from "@/components/shared/PublicPageViews";
import {
  buildMetadataFromSettings,
  getPublicHelpFaqPage,
  getPublicSettings,
} from "@/lib/data/public";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicSettings();
  return buildMetadataFromSettings(settings, "help-faq");
}

export default async function HelpFaqPage() {
  const data = await getPublicHelpFaqPage();
  return <HelpFaqPageView data={data} />;
}
