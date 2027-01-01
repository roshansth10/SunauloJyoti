import Image from "next/image";
import Link from "next/link";
import Hero from "@/components/home/Hero";
import SignatureMasala from "@/components/home/SignatureMasala";
import ProductsSection from "@/components/home/ProductsSection";
import Promo from "@/components/home/Promo";
import WhyChooseUs from "@/components/home/WhyChooseUs";
import Lifestyle from "@/components/home/Lifestyle";
import PaymentPartners from "@/components/home/PaymentPartners";
import ProductPromoBanner from "@/components/products/ProductPromoBanner";
import Categories from "@/components/products/Categories";
import FeaturedProduct from "@/components/products/FeaturedProduct";
import NewArrival from "@/components/products/NewArrival";
import BestSellingProduct from "@/components/products/BestSellingProduct";
import AboutHero from "@/components/about/AboutHero";
import ProductionProcess from "@/components/about/ProductionProcess";
import MissionVision from "@/components/about/MissionVision";
import OurPromise from "@/components/about/OurPromise";
import TestimonialsHero from "@/components/testimonials/TestimonialsHero";
import TestimonialCarousel from "@/components/testimonials/TestimonialCarousel";
import FeaturedTestimonial from "@/components/testimonials/FeaturedTestimonial";
import TestimonialsCTA from "@/components/testimonials/TestimonialsCTA";
import ContactForm from "@/components/contact/ContactForm";
import FaqAccordion from "@/components/help-faq/FaqAccordion";
import { buildWhatsAppUrl, isValidGoogleMapsEmbedUrl } from "@/lib/content/links";
import type {
  PublicAboutPageData,
  PublicContactPageData,
  PublicHelpFaqPageData,
  PublicHomePageData,
  PublicProductsPageData,
  PublicTestimonialsPageData,
} from "@/lib/content/types";

export function HomePageView({ data }: { data: PublicHomePageData }) {
  const order = data.sectionOrder?.length
    ? data.sectionOrder
    : [
        "hero",
        "signature",
        "featured_products",
        "promo",
        "why_choose_us",
        "lifestyle",
        "payment_partners",
      ];

  return (
    <>
      {order.map((key) => {
        switch (key) {
          case "hero":
            return data.heroVisible ? <Hero key={key} data={data.hero} /> : null;
          case "signature":
            return data.signatureVisible ? (
              <SignatureMasala
                key={key}
                heading={data.signatureHeading}
                items={data.signatureItems}
              />
            ) : null;
          case "featured_products":
            return data.featuredVisible ? (
              <ProductsSection
                key={key}
                heading={data.featuredHeading}
                items={data.featuredItems}
                whatsappDigits={data.settings.whatsappDigits}
              />
            ) : null;
          case "promo":
            return data.promoVisible ? <Promo key={key} offer={data.offer} /> : null;
          case "why_choose_us":
            return data.whyChooseVisible ? (
              <WhyChooseUs key={key} data={data.whyChoose} />
            ) : null;
          case "lifestyle":
            return data.lifestyleVisible ? (
              <Lifestyle key={key} data={data.lifestyle} />
            ) : null;
          case "payment_partners":
            return data.paymentPartnersVisible ? (
              <PaymentPartners key={key} data={data.paymentPartners} />
            ) : null;
          default:
            return null;
        }
      })}
    </>
  );
}

export function ProductsPageView({ data }: { data: PublicProductsPageData }) {
  const order = data.sectionOrder?.length
    ? data.sectionOrder
    : ["promo", "categories", "featured", "new_arrival", "bestsellers"];

  return (
    <>
      {order.map((key) => {
        switch (key) {
          case "promo":
            return data.promoVisible ? (
              <ProductPromoBanner
                key={key}
                offer={data.offer}
                whatsappDigits={data.settings.whatsappDigits}
              />
            ) : null;
          case "categories":
            return data.categoriesVisible ? (
              <Categories
                key={key}
                heading={data.categoriesHeading}
                categories={data.categories}
                products={data.catalogueProducts}
              />
            ) : null;
          case "featured":
            return data.featuredVisible ? (
              <FeaturedProduct
                key={key}
                heading={data.featuredHeading}
                items={data.featuredItems}
              />
            ) : null;
          case "new_arrival":
            return data.newArrivalVisible ? (
              <NewArrival
                key={key}
                data={data.newArrival}
                whatsappDigits={data.settings.whatsappDigits}
              />
            ) : null;
          case "bestsellers":
            return data.bestsellersVisible ? (
              <BestSellingProduct
                key={key}
                heading={data.bestsellersHeading}
                items={data.bestsellers}
              />
            ) : null;
          default:
            return null;
        }
      })}
    </>
  );
}

export function AboutPageView({ data }: { data: PublicAboutPageData }) {
  const order = data.sectionOrder?.length
    ? data.sectionOrder
    : ["hero", "process", "mission_vision", "promise"];

  return (
    <>
      {order.map((key) => {
        switch (key) {
          case "hero":
            return data.heroVisible ? <AboutHero key={key} data={data.hero} /> : null;
          case "process":
            return data.processVisible ? (
              <ProductionProcess key={key} data={data.process} />
            ) : null;
          case "mission_vision":
            return data.missionVisionVisible ? (
              <MissionVision key={key} data={data.missionVision} />
            ) : null;
          case "promise":
            return data.promiseVisible ? (
              <OurPromise key={key} data={data.promise} />
            ) : null;
          default:
            return null;
        }
      })}
    </>
  );
}

export function TestimonialsPageView({
  data,
}: {
  data: PublicTestimonialsPageData;
}) {
  const order = data.sectionOrder?.length
    ? data.sectionOrder
    : ["hero", "carousel", "featured", "cta"];

  return (
    <>
      {order.map((key) => {
        switch (key) {
          case "hero":
            return data.heroVisible ? (
              <TestimonialsHero key={key} data={data.hero} />
            ) : null;
          case "carousel":
            return data.carouselVisible ? (
              <TestimonialCarousel
                key={key}
                heading={data.carouselHeading}
                testimonials={data.testimonials}
              />
            ) : null;
          case "featured":
            return data.featuredVisible && data.featuredTestimonial ? (
              <FeaturedTestimonial
                key={key}
                meta={data.featuredMeta}
                testimonial={data.featuredTestimonial}
              />
            ) : null;
          case "cta":
            return data.ctaVisible ? (
              <TestimonialsCTA key={key} data={data.cta} />
            ) : null;
          default:
            return null;
        }
      })}
    </>
  );
}

export function ContactPageView({ data }: { data: PublicContactPageData }) {
  const safeMapUrl =
    data.mapVisible && isValidGoogleMapsEmbedUrl(data.map.embedUrl)
      ? data.map.embedUrl
      : null;

  return (
    <div className="bg-[#FAF9F5] pb-16 sm:pb-24">
      {data.bannerVisible && data.banner.imageUrl && (
        <div className="relative w-full h-[260px] sm:h-[380px] md:h-[460px] lg:h-[500px] overflow-hidden">
          <Image
            src={data.banner.imageUrl}
            alt={data.banner.imageAlt || data.banner.heading}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
        </div>
      )}

      {data.formVisible && (
        <div
          className={`container-px mx-auto max-w-3xl relative z-10 ${
            data.bannerVisible ? "-mt-16 sm:-mt-28 md:-mt-36 lg:-mt-40" : "pt-12"
          }`}
        >
          <div className="rounded-2xl sm:rounded-3xl bg-white p-6 sm:p-10 md:p-12 shadow-xl border border-black/5">
            <h1 className="text-center font-display text-2xl min-[400px]:text-3xl sm:text-4xl font-bold text-[#1E1E1E] mb-6 sm:mb-8">
              {data.banner.heading || "Contact Us"}
            </h1>
            <ContactForm
              config={data.form}
              whatsappDigits={data.settings.whatsappDigits}
            />
          </div>
        </div>
      )}

      {safeMapUrl && (
        <div className="container-px mx-auto max-w-5xl mt-12 sm:mt-16 md:mt-20">
          <div className="w-full overflow-hidden rounded-2xl sm:rounded-3xl shadow-lg border border-neutral-200 bg-neutral-100">
            <iframe
              src={safeMapUrl}
              width="100%"
              height="450"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              title={data.map.title || "Location on Google Maps"}
              className="w-full h-[320px] sm:h-[400px] md:h-[450px]"
            />
          </div>
        </div>
      )}
    </div>
  );
}

export function HelpFaqPageView({ data }: { data: PublicHelpFaqPageData }) {
  const { settings, header, groups, support } = data;
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappDigits,
    support.whatsappMessage || "Hello Jyoti Foods, I have an enquiry about your products."
  );

  return (
    <div className="bg-[#FAF9F5] py-10 sm:py-16 md:py-20">
      <div className="container-px mx-auto max-w-4xl">
        {data.headerVisible && (
          <div className="rounded-2xl sm:rounded-3xl bg-white p-6 sm:p-10 md:p-12 shadow-sm border border-black/5 mb-8 sm:mb-12">
            {header.badge && (
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-cream border border-brand-orange/20 text-brand-orange text-xs font-semibold tracking-wide uppercase mb-4">
                {header.badge}
              </div>
            )}
            <h1 className="font-display text-2xl sm:text-4xl lg:text-5xl font-bold text-brand-dark tracking-tight">
              {header.title}
            </h1>
            {header.lastUpdated && (
              <p className="mt-3 text-xs sm:text-sm font-medium text-neutral-500">
                Last Updated: {header.lastUpdated}
              </p>
            )}
            <div className="mt-6 text-sm sm:text-base leading-relaxed text-neutral-700 space-y-3">
              {header.introParagraphs?.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          </div>
        )}

        <FaqAccordion sections={groups} />

        {data.supportVisible && (
          <div className="mt-12 sm:mt-16 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-amber-50 via-white to-orange-50/40 p-6 sm:p-10 border border-brand-orange/20 shadow-sm">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-brand-dark mb-2">
              {support.heading}
            </h2>
            <p className="text-xs sm:text-sm text-neutral-600 mb-6">
              {support.description}
            </p>

            <div className="grid gap-4 sm:grid-cols-2 text-sm text-neutral-800 mb-8">
              <div className="space-y-1">
                <p className="font-semibold text-brand-dark">
                  Jyoti Foods / {settings.brandName}
                </p>
                <p className="text-neutral-600">{settings.address}</p>
                <p>
                  <span className="text-neutral-500">Website: </span>
                  <a
                    href={settings.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-brand-orange hover:underline font-medium break-all"
                  >
                    {settings.websiteUrl}
                  </a>
                </p>
              </div>
              <div className="space-y-2">
                <div>
                  <span className="text-neutral-500 block text-xs">
                    WhatsApp Enquiries
                  </span>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-brand-dark hover:text-brand-orange transition-colors inline-flex items-center gap-1.5"
                  >
                    {settings.phoneDisplay}
                  </a>
                </div>
                <div>
                  <span className="text-neutral-500 block text-xs">Email</span>
                  <a
                    href={`mailto:${settings.email}`}
                    className="font-medium text-brand-dark hover:text-brand-orange transition-colors break-all"
                  >
                    {settings.email}
                  </a>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-brand-orange/15">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-brand-orange px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-orange-dark shadow-xs"
              >
                {support.whatsappCtaLabel}
              </a>
              <a
                href={`mailto:${settings.email}`}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-brand-orange/40 bg-white px-5 py-2.5 text-sm font-semibold text-brand-orange transition-colors hover:bg-brand-cream"
              >
                {support.emailCtaLabel}
              </a>
              <Link
                href="/contact"
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl px-5 py-2.5 text-sm font-semibold text-neutral-700 transition-colors hover:text-brand-orange"
              >
                {support.contactFormCtaLabel}
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
