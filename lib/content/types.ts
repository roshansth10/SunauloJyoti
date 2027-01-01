export type ContentStatus = "draft" | "published" | "archived";
export type SimpleStatus = "draft" | "published";

export type PlacementKey =
  | "catalogue"
  | "home_signature"
  | "home_featured"
  | "products_featured"
  | "products_bestsellers";

export type PublicPageRoute =
  | "home"
  | "products"
  | "about"
  | "testimonials"
  | "contact"
  | "help-faq"
  | "privacy-policy"
  | "terms-and-conditions";

export const PUBLIC_PAGE_ROUTES: {
  route: PublicPageRoute;
  path: string;
  label: string;
  description: string;
}[] = [
  { route: "home", path: "/", label: "Home", description: "Hero, Signature Masala, Featured Products, Offer, Why Choose Us, Lifestyle & Payment Partners" },
  { route: "products", path: "/products", label: "Products", description: "Promo banner, Categories heading, Featured, New Arrival & Bestsellers headings" },
  { route: "about", path: "/about", label: "About Us", description: "Hero, Production Process steps, Mission & Vision, and Our Promise" },
  { route: "testimonials", path: "/testimonials", label: "Testimonials", description: "Hero image, carousel heading, featured story image & review CTA" },
  { route: "contact", path: "/contact", label: "Contact Us", description: "Top banner, form labels & topics, Web3Forms note & Google Maps embed" },
  { route: "help-faq", path: "/help-faq", label: "Help & FAQ", description: "Page header, intro text & support card copy (manage questions in FAQs)" },
  { route: "privacy-policy", path: "/privacy-policy", label: "Privacy Policy", description: "Effective dates, intro & all 12 policy sections" },
  { route: "terms-and-conditions", path: "/terms-and-conditions", label: "Terms & Conditions", description: "Effective dates, intro & all 19 legal sections" },
];

export const PLACEMENT_META: Record<
  PlacementKey,
  { label: string; page: string; description: string; supportsOverrides: boolean }
> = {
  catalogue: {
    label: "Products Catalogue",
    page: "/products",
    description: "Main filterable product row on the Products page.",
    supportsOverrides: false,
  },
  home_signature: {
    label: "Home Signature Masala",
    page: "/",
    description: "Signature Masala Collection 3-card showcase on Home.",
    supportsOverrides: true,
  },
  home_featured: {
    label: "Home Featured Products",
    page: "/",
    description: "Products You Will Love section on Home.",
    supportsOverrides: true,
  },
  products_featured: {
    label: "Products Featured Row",
    page: "/products",
    description: "Featured Product 3-card grid on Products page.",
    supportsOverrides: true,
  },
  products_bestsellers: {
    label: "Products Bestsellers",
    page: "/products",
    description: "Bestselling Product horizontal carousel on Products page.",
    supportsOverrides: true,
  },
};

// Safe structured rich-text blocks (no raw HTML, scripts, JSX, or iframes)
export type TextRun = {
  text: string;
  bold?: boolean;
  href?: string;
  external?: boolean;
};

export type RichTextBlock =
  | { type: "paragraph"; runs: TextRun[] }
  | { type: "subheading"; text: string }
  | { type: "bullet_list"; items: TextRun[][] }
  | { type: "callout"; title?: string; runs: TextRun[] }
  | {
      type: "contact_card";
      businessLabel?: string;
      showBusinessPrefix?: boolean;
      showAddressPrefix?: boolean;
      showWebsite?: boolean;
      useGlobalContact: true;
    };

// Product data
export interface ProductData {
  title: string;
  shortDescription: string;
  longDescription: string;
  imageUrl: string;
  altText: string;
  ctaLabel: string;
  ctaMode: "whatsapp" | "internal" | "custom";
  ctaHref: string;
  whatsappMessage: string;
}

export interface PlacementOverride {
  overrideTitle?: string | null;
  overrideDescription?: string | null;
  overrideImageUrl?: string | null;
  overrideAltText?: string | null;
  overrideCtaLabel?: string | null;
  overrideCtaHref?: string | null;
}

export interface ResolvedProduct {
  id: string;
  slug: string;
  categoryId: string;
  categoryName: string;
  title: string;
  shortDescription: string;
  longDescription: string;
  imageUrl: string;
  altText: string;
  ctaLabel: string;
  ctaHref: string;
  ctaIsExternal: boolean;
  displayOrder: number;
  hasOverrides?: boolean;
  overrides?: PlacementOverride | null;
}

// Promotions
export interface SharedOfferData {
  headline: string;
  subheadline: string;
  homeDescription: string;
  homeCtaLabel: string;
  homeCtaHref: string;
  productsCtaLabel: string;
  whatsappMessage: string;
  homeBackgroundImage: string;
  homeBackgroundAlt: string;
}

export interface NewArrivalData {
  heading: string;
  subheading: string;
  description: string;
  ctaLabel: string;
  whatsappMessage: string;
  imageUrl: string;
  imageAlt: string;
  linkedProductId: string | null;
}

// Page section data types
export interface HomeHeroData {
  heading: string;
  nepaliSubtitle: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  imageUrl: string;
  imageAlt: string;
}

export interface SectionHeadingData {
  title: string;
  subtitle?: string;
  description?: string;
  viewMoreLabel?: string;
  viewMoreHref?: string;
}

export interface WhyChooseFeature {
  icon: string;
  title: string;
  description: string;
  bgClass: "bg-card-yellow" | "bg-card-blue" | "bg-card-pink";
}

export interface WhyChooseData {
  title: string;
  description: string;
  features: WhyChooseFeature[];
}

export interface LifestyleData {
  imageUrl: string;
  imageAlt: string;
}

export interface PaymentPartner {
  name: string;
  src: string;
  width: number;
  height: number;
}

export interface PaymentPartnersData {
  heading: string;
  partners: PaymentPartner[];
}

export interface AboutHeroData {
  heading: string;
  subtitle: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  backgroundImage: string;
  backgroundAlt: string;
}

export interface ProcessStep {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
}

export interface ProductionProcessData {
  heading: string;
  subtitle: string;
  endBadgeLabel: string;
  steps: ProcessStep[];
}

export interface MissionVisionData {
  heading: string;
  subtitle: string;
  visionTitle: string;
  visionDescription: string;
  missionTitle: string;
  missionDescription: string;
}

export interface OurPromiseData {
  heading: string;
  imageUrl: string;
  imageAlt: string;
  paragraphs: string[];
}

export interface TestimonialsHeroData {
  srTitle: string;
  imageUrl: string;
  imageAlt: string;
}

export interface TestimonialsCarouselData {
  heading: string;
}

export interface TestimonialsFeaturedData {
  srHeading: string;
  imageUrl: string;
  imageAlt: string;
}

export interface TestimonialsCtaData {
  heading: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  imageUrl: string;
  imageAlt: string;
}

export interface ContactBannerData {
  heading: string;
  imageUrl: string;
  imageAlt: string;
}

export interface ContactFormData {
  firstNamePlaceholder: string;
  lastNamePlaceholder: string;
  emailPlaceholder: string;
  phonePlaceholder: string;
  helpTopicLabel: string;
  helpTopicPlaceholder: string;
  helpTopics: string[];
  submitLabel: string;
  submittingLabel: string;
  successTitle: string;
  successMessage: string;
  errorMessage: string;
  subjectLine: string;
  fromName: string;
}

export interface ContactMapData {
  embedUrl: string;
  title: string;
}

export interface HelpFaqHeaderData {
  badge: string;
  title: string;
  lastUpdated: string;
  introParagraphs: string[];
}

export interface HelpFaqSupportData {
  heading: string;
  description: string;
  whatsappCtaLabel: string;
  whatsappMessage: string;
  emailCtaLabel: string;
  contactFormCtaLabel: string;
}

export interface LegalSection {
  id: string;
  title: string;
  blocks: RichTextBlock[];
  footerNote?: string;
}

export interface LegalDocumentData {
  badge: string;
  title: string;
  effectiveDate: string;
  lastUpdated: string;
  introBlocks: RichTextBlock[];
  tocTitle: string;
  whatsappMessage: string;
  sections: LegalSection[];
}

// Testimonial data
export interface TestimonialData {
  name: string;
  location: string;
  avatarUrl: string | null;
  rating: number;
  quote: string;
  date: string | null;
}

export interface ResolvedTestimonial extends TestimonialData {
  id: string;
  isFeatured: boolean;
  displayOrder: number;
}

// FAQ data
export interface ResolvedFaqGroup {
  id: string;
  slug: string;
  title: string;
  displayOrder: number;
  items: {
    id: string;
    question: string;
    blocks: RichTextBlock[];
    displayOrder: number;
  }[];
}

// Site-wide settings
export interface NavLinkItem {
  label: string;
  href: string;
}

export interface SocialLinkItem {
  platform: "instagram" | "facebook" | "tiktok";
  label: string;
  href: string;
}

export interface PageSeoSettings {
  title: string;
  description: string;
  ogImage?: string | null;
}

export interface SiteSettingsData {
  brandName: string;
  companyName: string;
  logoUrl: string;
  logoAlt: string;
  phoneDisplay: string;
  whatsappDigits: string;
  whatsappDefaultMessage: string;
  email: string;
  address: string;
  websiteUrl: string;
  headerNavLinks: NavLinkItem[];
  headerCtaLabel: string;
  headerCtaHref: string;
  footerDescription: string;
  footerCompanyHeading: string;
  footerCompanyLinks: NavLinkItem[];
  footerExploreHeading: string;
  footerExploreLinks: NavLinkItem[];
  footerContactHeading: string;
  socialLinks: SocialLinkItem[];
  copyrightText: string;
  developerCreditLabel: string;
  developerName: string;
  developerUrl: string;
  developerLogoUrl: string;
  preloaderEnabled: boolean;
  preloaderTitle: string;
  preloaderSubtitle: string;
  preloaderEnterWithSoundLabel: string;
  preloaderEnterMutedLabel: string;
  preloaderSkipLabel: string;
  preloaderVideoUrl: string;
  audioEnabled: boolean;
  audioTrackUrl: string;
  audioButtonLabel: string;
  seoByRoute: Record<PublicPageRoute, PageSeoSettings>;
}

// Category
export interface CategorySummary {
  id: string;
  name: string;
  slug: string;
  description: string;
  displayOrder: number;
}

// Media
export interface MediaAssetRecord {
  id: string;
  storageKey: string;
  url: string;
  storageProvider: "static_public" | "vercel_blob" | "local_disk";
  kind: "image" | "audio" | "video";
  mimeType: string;
  sizeBytes: number;
  width: number | null;
  height: number | null;
  altText: string;
  focalPointX: number;
  focalPointY: number;
  originalFilename: string;
  createdAt: string;
  updatedAt: string;
  usageCount?: number;
}

export interface MediaUsageRef {
  entityType: string;
  entityId: string;
  label: string;
  field: string;
}

// Public page payload types
export interface PublicHomePageData {
  sectionOrder: string[];
  heroVisible: boolean;
  hero: HomeHeroData;
  signatureVisible: boolean;
  signatureHeading: SectionHeadingData;
  signatureItems: ResolvedProduct[];
  featuredVisible: boolean;
  featuredHeading: SectionHeadingData;
  featuredItems: ResolvedProduct[];
  promoVisible: boolean;
  offer: SharedOfferData;
  whyChooseVisible: boolean;
  whyChoose: WhyChooseData;
  lifestyleVisible: boolean;
  lifestyle: LifestyleData;
  paymentPartnersVisible: boolean;
  paymentPartners: PaymentPartnersData;
  settings: SiteSettingsData;
}

export interface PublicProductsPageData {
  sectionOrder: string[];
  promoVisible: boolean;
  offer: SharedOfferData;
  categoriesVisible: boolean;
  categoriesHeading: SectionHeadingData;
  categories: CategorySummary[];
  catalogueProducts: ResolvedProduct[];
  featuredVisible: boolean;
  featuredHeading: SectionHeadingData;
  featuredItems: ResolvedProduct[];
  newArrivalVisible: boolean;
  newArrival: NewArrivalData;
  bestsellersVisible: boolean;
  bestsellersHeading: SectionHeadingData;
  bestsellers: ResolvedProduct[];
  settings: SiteSettingsData;
}

export interface PublicAboutPageData {
  sectionOrder: string[];
  heroVisible: boolean;
  hero: AboutHeroData;
  processVisible: boolean;
  process: ProductionProcessData;
  missionVisionVisible: boolean;
  missionVision: MissionVisionData;
  promiseVisible: boolean;
  promise: OurPromiseData;
}

export interface PublicTestimonialsPageData {
  sectionOrder: string[];
  heroVisible: boolean;
  hero: TestimonialsHeroData;
  carouselVisible: boolean;
  carouselHeading: TestimonialsCarouselData;
  testimonials: ResolvedTestimonial[];
  featuredVisible: boolean;
  featuredMeta: TestimonialsFeaturedData;
  featuredTestimonial: ResolvedTestimonial | null;
  ctaVisible: boolean;
  cta: TestimonialsCtaData;
}

export interface PublicContactPageData {
  bannerVisible: boolean;
  banner: ContactBannerData;
  formVisible: boolean;
  form: ContactFormData;
  mapVisible: boolean;
  map: ContactMapData;
  settings: SiteSettingsData;
}

export interface PublicHelpFaqPageData {
  headerVisible: boolean;
  header: HelpFaqHeaderData;
  groups: ResolvedFaqGroup[];
  supportVisible: boolean;
  support: HelpFaqSupportData;
  settings: SiteSettingsData;
}

export interface PublicLegalPageData {
  documentVisible: boolean;
  document: LegalDocumentData;
  settings: SiteSettingsData;
}
