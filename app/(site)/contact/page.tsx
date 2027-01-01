import type { Metadata } from "next";
import { ContactPageView } from "@/components/shared/PublicPageViews";
import {
  buildMetadataFromSettings,
  getPublicContactPage,
  getPublicSettings,
} from "@/lib/data/public";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicSettings();
  return buildMetadataFromSettings(settings, "contact");
}

export default async function ContactPage() {
  const data = await getPublicContactPage();
  return <ContactPageView data={data} />;
}
