import type { Metadata } from "next";
import { TestimonialsPageView } from "@/components/shared/PublicPageViews";
import {
  buildMetadataFromSettings,
  getPublicSettings,
  getPublicTestimonialsPage,
} from "@/lib/data/public";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicSettings();
  return buildMetadataFromSettings(settings, "testimonials");
}

export default async function TestimonialsPage() {
  const data = await getPublicTestimonialsPage();
  return <TestimonialsPageView data={data} />;
}
