import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import WhatsAppButton from "@/components/layout/WhatsAppButton";
import LenisProvider from "@/components/layout/LenisProvider";
import Preloader from "@/components/layout/Preloader";
import BackgroundMusic from "@/components/layout/BackgroundMusic";
import { getPublicSettings } from "@/lib/data/public";

export const dynamic = "force-dynamic";

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getPublicSettings();

  return (
    <div className="site-shell flex min-h-screen flex-col w-full overflow-x-clip">
      {settings.preloaderEnabled && (
        <Preloader
          logoUrl={settings.logoUrl}
          logoAlt={settings.logoAlt}
          title={settings.preloaderTitle}
          subtitle={settings.preloaderSubtitle}
          enterWithSoundLabel={settings.preloaderEnterWithSoundLabel}
          enterMutedLabel={settings.preloaderEnterMutedLabel}
          skipLabel={settings.preloaderSkipLabel}
          videoUrl={settings.preloaderVideoUrl}
        />
      )}
      {settings.audioEnabled && (
        <BackgroundMusic
          audioUrl={settings.audioTrackUrl}
          buttonLabel={settings.audioButtonLabel}
          skipPreloader={!settings.preloaderEnabled}
        />
      )}
      <LenisProvider />
      <Header
        logoUrl={settings.logoUrl}
        logoAlt={settings.logoAlt}
        navLinks={settings.headerNavLinks}
        ctaLabel={settings.headerCtaLabel}
        ctaHref={settings.headerCtaHref}
      />
      {/* Spacer that matches fixed header height so content isn't hidden underneath */}
      <div className="h-16 sm:h-20 shrink-0" aria-hidden="true" />
      <main className="flex-1 w-full overflow-x-clip">{children}</main>
      <Footer settings={settings} />
      <WhatsAppButton
        whatsappDigits={settings.whatsappDigits}
        message={settings.whatsappDefaultMessage}
      />
    </div>
  );
}
