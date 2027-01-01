import type { Metadata } from "next";
import LegalPageView from "@/components/shared/LegalPageView";
import {
  buildMetadataFromSettings,
  getPublicPrivacyPolicyPage,
  getPublicSettings,
} from "@/lib/data/public";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicSettings();
  return buildMetadataFromSettings(settings, "privacy-policy");
}

export default async function PrivacyPolicyPage() {
  const data = await getPublicPrivacyPolicyPage();
  return <LegalPageView data={data} />;
}
