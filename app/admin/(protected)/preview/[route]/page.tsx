import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import LegalPageView from "@/components/shared/LegalPageView";
import {
  AboutPageView,
  ContactPageView,
  HelpFaqPageView,
  HomePageView,
  ProductsPageView,
  TestimonialsPageView,
} from "@/components/shared/PublicPageViews";
import { requireAdminSession } from "@/lib/auth/session";
import {
  getPreviewAboutPage,
  getPreviewContactPage,
  getPreviewHelpFaqPage,
  getPreviewHomePage,
  getPreviewLegalPage,
  getPreviewProductsPage,
  getPreviewSettings,
  getPreviewTestimonialsPage,
} from "@/lib/data/preview";

export const dynamic = "force-dynamic";

export default async function AdminDraftPreviewPage({
  params,
}: {
  params: Promise<{ route: string }>;
}) {
  await requireAdminSession();
  const { route } = await params;
  const settings = await getPreviewSettings();

  let content: React.ReactNode = null;

  switch (route) {
    case "home":
      content = <HomePageView data={await getPreviewHomePage()} />;
      break;
    case "products":
      content = <ProductsPageView data={await getPreviewProductsPage()} />;
      break;
    case "about":
      content = <AboutPageView data={await getPreviewAboutPage()} />;
      break;
    case "testimonials":
      content = <TestimonialsPageView data={await getPreviewTestimonialsPage()} />;
      break;
    case "contact":
      content = <ContactPageView data={await getPreviewContactPage()} />;
      break;
    case "help-faq":
      content = <HelpFaqPageView data={await getPreviewHelpFaqPage()} />;
      break;
    case "privacy-policy":
      content = <LegalPageView data={await getPreviewLegalPage("privacy-policy")} />;
      break;
    case "terms-and-conditions":
      content = <LegalPageView data={await getPreviewLegalPage("terms-and-conditions")} />;
      break;
    default:
      notFound();
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Private Draft Preview Bar */}
      <div className="sticky top-0 z-[80] flex flex-wrap items-center justify-between gap-2 bg-[#2B1D0E] px-4 py-2.5 text-white shadow-md">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href={route === "home" ? "/admin/pages/home" : `/admin/pages/${route}`}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-white/10 px-3 text-xs font-semibold hover:bg-white/20"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Editor
          </Link>
          <span className="truncate text-xs font-semibold text-amber-300">
            PRIVATE DRAFT PREVIEW — Not visible to customers until published
          </span>
        </div>
      </div>

      {/* Render real public layout components WITHOUT Preloader, Audio, or Lenis */}
      <div className="site-shell flex min-h-screen flex-col w-full overflow-x-clip">
        <Header
          logoUrl={settings.logoUrl}
          logoAlt={settings.logoAlt}
          navLinks={settings.headerNavLinks}
          ctaLabel={settings.headerCtaLabel}
          ctaHref={settings.headerCtaHref}
        />
        <div className="h-16 sm:h-20 shrink-0" aria-hidden="true" />
        <main className="flex-1 w-full overflow-x-clip">{content}</main>
        <Footer settings={settings} />
      </div>
    </div>
  );
}
