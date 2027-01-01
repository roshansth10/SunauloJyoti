import type { Metadata } from "next";
import LegalPageView from "@/components/shared/LegalPageView";
import {
  buildMetadataFromSettings,
  getPublicSettings,
  getPublicTermsPage,
} from "@/lib/data/public";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicSettings();
  return buildMetadataFromSettings(settings, "terms-and-conditions");
}

export default async function TermsAndConditionsPage() {
  const data = await getPublicTermsPage();
  return <LegalPageView data={data} />;
}
