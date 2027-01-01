import type {
  NewArrivalData,
  PlacementKey,
  PlacementOverride,
  ProductData,
  PublicPageRoute,
  SharedOfferData,
  SiteSettingsData,
  TestimonialData,
} from "@/lib/content/types";
import {
  DEFAULT_EMAIL,
  DEFAULT_PHONE_DISPLAY,
  DEFAULT_WEBSITE_URL,
  DEFAULT_WHATSAPP_DIGITS,
} from "@/lib/content/links";
import {
  SEED_PRIVACY_POLICY,
  SEED_TERMS_AND_CONDITIONS,
} from "@/lib/db/seed-legal";

export interface SeedCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  displayOrder: number;
}

export const SEED_CATEGORIES: SeedCategory[] = [
  {
    id: "cat-masala-blends",
    name: "Masala Blends",
    slug: "masala-blends",
    description: "Aromatic mixed spice blends crafted for everyday Nepali kitchens.",
    displayOrder: 0,
  },
  {
    id: "cat-himalayan-pink-salt",
    name: "Himalayan Pink Salt",
    slug: "himalayan-pink-salt",
    description: "Mineral-rich pink crystal salt, rock salt, and Sidhey Noon varieties.",
    displayOrder: 1,
  },
  {
    id: "cat-turmeric-powder",
    name: "Turmeric Powder",
    slug: "turmeric-powder",
    description: "Pure, naturally vibrant turmeric powder ground from selected roots.",
    displayOrder: 2,
  },
  {
    id: "cat-chilli-powder",
    name: "Chilli Powder",
    slug: "chilli-powder",
    description: "Sun-dried fiery red chilli powder and masala blends.",
    displayOrder: 3,
  },
  {
    id: "cat-cumin-coriander",
    name: "Cumin & Coriander",
    slug: "cumin-coriander",
    description: "Finely roasted jeera and aromatic dhaniya powders.",
    displayOrder: 4,
  },
  {
    id: "cat-szechuan-pepper",
    name: "Szechuan Pepper",
    slug: "szechuan-pepper",
    description: "Authentic Himalayan Timur spices with signature tingling citrus aroma.",
    displayOrder: 5,
  },
];

export interface SeedProduct {
  id: string;
  slug: string;
  categoryId: string;
  displayOrder: number;
  data: ProductData;
}

export const SEED_PRODUCTS: SeedProduct[] = [
  {
    id: "turmeric-powder",
    slug: "turmeric-powder",
    categoryId: "cat-turmeric-powder",
    displayOrder: 0,
    data: {
      title: "Turmeric powder",
      shortDescription:
        "100% pure turmeric powder made from carefully selected turmeric roots, delivering natural color, freshness, and authentic flavor.",
      longDescription: "",
      imageUrl: "/images/Product Img/Turmeric Powder.jpg",
      altText: "Turmeric powder",
      ctaLabel: "Order Now",
      ctaMode: "whatsapp",
      ctaHref: "",
      whatsappMessage: "Hey, I would like to order Turmeric powder from Sunaulo Jyoti",
    },
  },
  {
    id: "pink-salt",
    slug: "pink-salt",
    categoryId: "cat-himalayan-pink-salt",
    displayOrder: 1,
    data: {
      title: "Pink Salt",
      shortDescription:
        "Pure Himalayan pink crystal salt rich in natural trace minerals and mild earthy taste.",
      longDescription: "",
      imageUrl: "/images/Product Img/Sidhey Nun.jpg",
      altText: "Pink Salt",
      ctaLabel: "Order Now",
      ctaMode: "whatsapp",
      ctaHref: "",
      whatsappMessage: "Hey, I would like to order Pink Salt from Sunaulo Jyoti",
    },
  },
  {
    id: "mix-masala",
    slug: "mix-masala",
    categoryId: "cat-masala-blends",
    displayOrder: 2,
    data: {
      title: "Mix Masala",
      shortDescription:
        "An all-purpose blend of premium spices that adds rich flavor and aroma to curries, vegetables, and everyday meals.",
      longDescription: "",
      imageUrl: "/images/Product Img/Mix Masala.png",
      altText: "Mix Masala",
      ctaLabel: "Order Now",
      ctaMode: "whatsapp",
      ctaHref: "",
      whatsappMessage: "Hey, I would like to order Mix Masala from Sunaulo Jyoti",
    },
  },
  {
    id: "cumin",
    slug: "cumin",
    categoryId: "cat-cumin-coriander",
    displayOrder: 3,
    data: {
      title: "Cumin",
      shortDescription:
        "Finely roasted and ground jeera (cumin) powder with intense savory warmth.",
      longDescription: "",
      imageUrl: "/images/Product Img/Jeera Masala.jpg",
      altText: "Cumin",
      ctaLabel: "Order Now",
      ctaMode: "whatsapp",
      ctaHref: "",
      whatsappMessage: "Hey, I would like to order Cumin from Sunaulo Jyoti",
    },
  },
  {
    id: "chilli-masala",
    slug: "chilli-masala",
    categoryId: "cat-chilli-powder",
    displayOrder: 4,
    data: {
      title: "Chilli Masala",
      shortDescription:
        "Bright red, fiery chilli powder carefully sun-dried to bring natural heat and color.",
      longDescription: "",
      imageUrl: "/images/Product Img/Chilli Masala.png",
      altText: "Chilli Masala",
      ctaLabel: "Order Now",
      ctaMode: "whatsapp",
      ctaHref: "",
      whatsappMessage: "Hey, I would like to order Chilli Masala from Sunaulo Jyoti",
    },
  },
  {
    id: "coriander-masala",
    slug: "coriander-masala",
    categoryId: "cat-cumin-coriander",
    displayOrder: 5,
    data: {
      title: "Coriander Masala",
      shortDescription:
        "Aromatic dhaniya (coriander) powder ground from whole seeds to enhance sauces and stews.",
      longDescription: "",
      imageUrl: "/images/Product Img/Coriander masala.jpg",
      altText: "Coriander Masala",
      ctaLabel: "Order Now",
      ctaMode: "whatsapp",
      ctaHref: "",
      whatsappMessage: "Hey, I would like to order Coriander Masala from Sunaulo Jyoti",
    },
  },
  {
    id: "rock-salt",
    slug: "rock-salt",
    categoryId: "cat-himalayan-pink-salt",
    displayOrder: 6,
    data: {
      title: "Rock Salt",
      shortDescription:
        "Traditional Birey Nun rich in authentic minerals, famous for tang and digestion.",
      longDescription: "",
      imageUrl: "/images/Product Img/BireyNun Masala.jpg",
      altText: "Rock Salt",
      ctaLabel: "Order Now",
      ctaMode: "whatsapp",
      ctaHref: "",
      whatsappMessage: "Hey, I would like to order Rock Salt from Sunaulo Jyoti",
    },
  },
  {
    id: "chatpat-masala",
    slug: "chatpat-masala",
    categoryId: "cat-masala-blends",
    displayOrder: 7,
    data: {
      title: "Chatpat Masala",
      shortDescription:
        "Zesty street-style chatpat seasoning perfect for snacks, chats, and fruits.",
      longDescription: "",
      imageUrl: "/images/Product Img/Chatpat Masala.jpg",
      altText: "Chatpat Masala",
      ctaLabel: "Order Now",
      ctaMode: "whatsapp",
      ctaHref: "",
      whatsappMessage: "Hey, I would like to order Chatpat Masala from Sunaulo Jyoti",
    },
  },
  {
    id: "timur-masala",
    slug: "timur-masala",
    categoryId: "cat-szechuan-pepper",
    displayOrder: 8,
    data: {
      title: "Timur Masala",
      shortDescription:
        "Authentic Himalayan Timur providing the signature tingling citrus punch.",
      longDescription: "",
      imageUrl: "/images/Product Img/Timur Masala.jpg",
      altText: "Timur Masala",
      ctaLabel: "Order Now",
      ctaMode: "whatsapp",
      ctaHref: "",
      whatsappMessage: "Hey, I would like to order Timur Masala from Sunaulo Jyoti",
    },
  },
  {
    id: "special-meat-masala",
    slug: "special-meat-masala",
    categoryId: "cat-masala-blends",
    displayOrder: 9,
    data: {
      title: "Special Meat Masala",
      shortDescription:
        "Robust masala formulation tailored to infuse rich savoriness into meat curries.",
      longDescription: "",
      imageUrl: "/images/Product Img/Special Meat Masala.jpg",
      altText: "Special Meat Masala",
      ctaLabel: "Order Now",
      ctaMode: "whatsapp",
      ctaHref: "",
      whatsappMessage: "Hey, I would like to order Special Meat Masala from Sunaulo Jyoti",
    },
  },
  {
    id: "sidhey-noon",
    slug: "sidhey-noon",
    categoryId: "cat-himalayan-pink-salt",
    displayOrder: 10,
    data: {
      title: "Sidhey Noon",
      shortDescription:
        "Classic pristine Sidhey Noon crystal powder for everyday health and wholesome cooking.",
      longDescription: "",
      imageUrl: "/images/Product Img/Sidhey noon.jpg",
      altText: "Sidhey Noon",
      ctaLabel: "Order Now",
      ctaMode: "whatsapp",
      ctaHref: "",
      whatsappMessage: "Hey, I would like to order Sidhey Noon from Sunaulo Jyoti",
    },
  },
  // Real master product used in Featured sections; intentionally NOT in the initial 11 catalogue tiles
  {
    id: "chiya-masala",
    slug: "chiya-masala",
    categoryId: "cat-masala-blends",
    displayOrder: 11,
    data: {
      title: "Chiya Masala",
      shortDescription:
        "A fragrant blend of aromatic spices that brings warmth, rich flavor, and authentic taste to every cup of tea.",
      longDescription: "",
      imageUrl: "/images/chiya-masala-jar.webp",
      altText: "Chiya Masala",
      ctaLabel: "Order Now",
      ctaMode: "whatsapp",
      ctaHref: "",
      whatsappMessage: "Hey, I would like to order Chiya Masala from Sunaulo Jyoti",
    },
  },
];

export interface SeedPlacement {
  id: string;
  placementKey: PlacementKey;
  productId: string;
  displayOrder: number;
  overrides: PlacementOverride | null;
}

export const SEED_PLACEMENTS: SeedPlacement[] = [
  // Exact 11 initial catalogue tiles (Chiya Masala is intentionally NOT included here)
  ...[
    "turmeric-powder",
    "pink-salt",
    "mix-masala",
    "cumin",
    "chilli-masala",
    "coriander-masala",
    "rock-salt",
    "chatpat-masala",
    "timur-masala",
    "special-meat-masala",
    "sidhey-noon",
  ].map((productId, idx) => ({
    id: `pl-catalogue-${productId}`,
    placementKey: "catalogue" as const,
    productId,
    displayOrder: idx,
    overrides: null,
  })),

  // Home SignatureMasala collection — preserves longer marketing copy and /products link
  {
    id: "pl-home_signature-chilli-masala",
    placementKey: "home_signature",
    productId: "chilli-masala",
    displayOrder: 0,
    overrides: {
      overrideDescription:
        "A fiery and bold spice blend crafted with premium red chillis and aromatic herbs. It brings a vibrant heat and rich color to your curries, marinades, and everyday dishes — perfect for those who love a spicy kick in every bite.",
      overrideCtaHref: "/products",
    },
  },
  {
    id: "pl-home_signature-chatpat-masala",
    placementKey: "home_signature",
    productId: "chatpat-masala",
    displayOrder: 1,
    overrides: {
      overrideDescription:
        "A tangy, zesty, and perfectly balanced spice mix that delivers a burst of chatpata flavor in every sprinkle. Ideal for snacks, chaats, fruits, and street-style dishes — it transforms simple ingredients into an irresistible treat.",
      overrideCtaHref: "/products",
    },
  },
  {
    id: "pl-home_signature-special-meat-masala",
    placementKey: "home_signature",
    productId: "special-meat-masala",
    displayOrder: 2,
    overrides: {
      overrideDescription:
        "A rich and aromatic masala specially crafted for meat lovers. Blended with premium whole spices, it infuses your chicken, mutton, and pork dishes with deep, authentic flavor — making every meal a hearty celebration.",
      overrideCtaHref: "/products",
    },
  },

  // Home ProductsSection (separate ordered list sharing product IDs + alternate packet photos)
  {
    id: "pl-home_featured-chiya-masala",
    placementKey: "home_featured",
    productId: "chiya-masala",
    displayOrder: 0,
    overrides: null,
  },
  {
    id: "pl-home_featured-mix-masala",
    placementKey: "home_featured",
    productId: "mix-masala",
    displayOrder: 1,
    overrides: {
      overrideImageUrl: "/images/mix-masala-packet.webp",
    },
  },
  {
    id: "pl-home_featured-turmeric-powder",
    placementKey: "home_featured",
    productId: "turmeric-powder",
    displayOrder: 2,
    overrides: {
      overrideTitle: "Turmeric Powder",
      overrideImageUrl: "/images/turmeric-packet.webp",
    },
  },

  // Products page FeaturedProduct (separate ordered list sharing product IDs + alternate packet photos)
  {
    id: "pl-products_featured-chiya-masala",
    placementKey: "products_featured",
    productId: "chiya-masala",
    displayOrder: 0,
    overrides: null,
  },
  {
    id: "pl-products_featured-mix-masala",
    placementKey: "products_featured",
    productId: "mix-masala",
    displayOrder: 1,
    overrides: {
      overrideImageUrl: "/images/mix-masala-packet.webp",
    },
  },
  {
    id: "pl-products_featured-turmeric-powder",
    placementKey: "products_featured",
    productId: "turmeric-powder",
    displayOrder: 2,
    overrides: {
      overrideTitle: "Turmeric Powder",
      overrideImageUrl: "/images/turmeric-packet.webp",
    },
  },

  // Products page Bestsellers (5 ordered references)
  ...[
    "mix-masala",
    "rock-salt",
    "turmeric-powder",
    "cumin",
    "chilli-masala",
  ].map((productId, idx) => ({
    id: `pl-products_bestsellers-${productId}`,
    placementKey: "products_bestsellers" as const,
    productId,
    displayOrder: idx,
    overrides: null,
  })),
];

export const SEED_FIRST_ORDER_OFFER: SharedOfferData = {
  headline: "20% OFF",
  subheadline: "For First Online Order",
  homeDescription: "Deliver authentic, pure, and high quality spice powders.",
  homeCtaLabel: "Order Now",
  homeCtaHref: "/products",
  productsCtaLabel: "Order Now",
  whatsappMessage: "Hello Sunaulo Jyoti, I would like to claim 20% off for my first online order!",
  homeBackgroundImage: "/images/promo-bg-faded.jpg",
  homeBackgroundAlt: "",
};

export const SEED_NEW_ARRIVAL: NewArrivalData = {
  heading: "New Arrival",
  subheading: "Introducing Jyoti's Special Black Pepper",
  description: "Crafted with premium spices to make every cup warm, flavorful, and refreshing.",
  ctaLabel: "Order Now",
  whatsappMessage: "Hello Sunaulo Jyoti, I would like to order the New Arrival Jyoti Special Black Pepper!",
  imageUrl: "/images/Product Img/sasu.png",
  imageAlt: "Introducing Jyoti's Special Black Pepper with spice collection",
  linkedProductId: null,
};

export interface SeedPageSection {
  id: string;
  pageRoute: PublicPageRoute;
  sectionKey: string;
  label: string;
  displayOrder: number;
  visible: boolean;
  data: Record<string, unknown>;
}

export const SEED_PAGE_SECTIONS: SeedPageSection[] = [
  // HOME
  {
    id: "home:hero",
    pageRoute: "home",
    sectionKey: "hero",
    label: "Hero Banner",
    displayOrder: 0,
    visible: true,
    data: {
      heading: "Bringing Authentic Flavor to Every Kitchen",
      nepaliSubtitle: "शुद्ध स्वादका लागि ज्योति फुड्स नै रोजौँ !",
      description:
        "Experience the richness of premium spices crafted from carefully selected ingredients.",
      ctaLabel: "Explore Products",
      ctaHref: "/products",
      imageUrl: "/images/Heroproducts1.png",
      imageAlt: "Sunaulo Jyoti spice collection",
    },
  },
  {
    id: "home:signature",
    pageRoute: "home",
    sectionKey: "signature",
    label: "Signature Masala Collection",
    displayOrder: 1,
    visible: true,
    data: {
      title: "Signature Masala Collection",
      subtitle: "परम्परागत स्वाद, आधुनिक गुणस्तर",
      viewMoreLabel: "View More",
      viewMoreHref: "/products",
    },
  },
  {
    id: "home:featured_products",
    pageRoute: "home",
    sectionKey: "featured_products",
    label: "Products You Will Love",
    displayOrder: 2,
    visible: true,
    data: {
      title: "Products You Will Love",
      subtitle: "(ग्राहकहरूको पहिलो रोजाइ)",
      description:
        "Discover Jyoti's best-selling products, loved by customers for their exceptional quality, authentic flavors, and carefully selected ingredients.",
    },
  },
  {
    id: "home:promo",
    pageRoute: "home",
    sectionKey: "promo",
    label: "First Order Offer Banner",
    displayOrder: 3,
    visible: true,
    data: {
      useSharedOffer: true,
    },
  },
  {
    id: "home:why_choose_us",
    pageRoute: "home",
    sectionKey: "why_choose_us",
    label: "Why Choose Jyoti Foods",
    displayOrder: 4,
    visible: true,
    data: {
      title: "Why Choose Jyoti Foods?",
      description:
        "Delivering pure, authentic spices crafted with quality, freshness, and tradition in every pack.",
      features: [
        {
          icon: "🏆",
          title: "Premium Quality",
          description: "Carefully selected spices for unmatched freshness and quality.",
          bgClass: "bg-card-yellow",
        },
        {
          icon: "🌿",
          title: "Authentic Taste",
          description: "Rich, aromatic blends that elevate every meal.",
          bgClass: "bg-card-blue",
        },
        {
          icon: "🧼",
          title: "Hygienically Processed",
          description: "Packed with care to ensure purity, freshness, and safety.",
          bgClass: "bg-card-pink",
        },
      ],
    },
  },
  {
    id: "home:lifestyle",
    pageRoute: "home",
    sectionKey: "lifestyle",
    label: "Lifestyle Banner",
    displayOrder: 5,
    visible: true,
    data: {
      imageUrl: "/images/lifestyle-cooking.jpg",
      imageAlt: "A home cook preparing a dish with Sunaulo Jyoti spices",
    },
  },
  {
    id: "home:payment_partners",
    pageRoute: "home",
    sectionKey: "payment_partners",
    label: "Payment Partners",
    displayOrder: 6,
    visible: true,
    data: {
      heading: "Our Payment Partners",
      partners: [
        { name: "NIC ASIA Bank", src: "/images/partners/NIC-logo.png", width: 1080, height: 1080 },
        { name: "eSewa", src: "/images/partners/esewa.png", width: 1969, height: 1144 },
        { name: "Khalti", src: "/images/partners/khalti.webp", width: 400, height: 180 },
        { name: "connectIPS", src: "/images/partners/cips_logo.png", width: 1200, height: 1200 },
      ],
    },
  },

  // PRODUCTS
  {
    id: "products:promo",
    pageRoute: "products",
    sectionKey: "promo",
    label: "First Order Promo Banner",
    displayOrder: 0,
    visible: true,
    data: { useSharedOffer: true },
  },
  {
    id: "products:categories",
    pageRoute: "products",
    sectionKey: "categories",
    label: "Product Categories Section",
    displayOrder: 1,
    visible: true,
    data: {
      title: "Product Categories",
      subtitle: "Browse our complete range of freshly packed, authentic Jyoti spices and salts",
    },
  },
  {
    id: "products:featured",
    pageRoute: "products",
    sectionKey: "featured",
    label: "Featured Product Section",
    displayOrder: 2,
    visible: true,
    data: {
      title: "Featured Product",
      description:
        "Mix Masala is one of our most-loved spice blends, known for its rich aroma and authentic taste that enhances every meal.",
    },
  },
  {
    id: "products:new_arrival",
    pageRoute: "products",
    sectionKey: "new_arrival",
    label: "New Arrival Campaign Banner",
    displayOrder: 3,
    visible: true,
    data: { useNewArrivalCampaign: true },
  },
  {
    id: "products:bestsellers",
    pageRoute: "products",
    sectionKey: "bestsellers",
    label: "Bestselling Product Section",
    displayOrder: 4,
    visible: true,
    data: {
      title: "Bestselling Product",
    },
  },

  // ABOUT
  {
    id: "about:hero",
    pageRoute: "about",
    sectionKey: "hero",
    label: "About Hero",
    displayOrder: 0,
    visible: true,
    data: {
      heading: "About Jyoti Foods",
      subtitle: "Rooted in Tradition. Crafted for Every Kitchen.",
      description:
        "Since 2008, Jyoti Foods has been committed to bringing pure spices and authentic flavors to every household. We carefully source, process, and package every product to ensure freshness, quality, and the rich taste of tradition.",
      ctaLabel: "Explore Products",
      ctaHref: "/products",
      backgroundImage: "/images/top-about.jpeg",
      backgroundAlt: "Jyoti Foods spices heritage",
    },
  },
  {
    id: "about:process",
    pageRoute: "about",
    sectionKey: "process",
    label: "Our Production Process",
    displayOrder: 1,
    visible: true,
    data: {
      heading: "Our Production Process",
      subtitle: "From carefully selected ingredients to your kitchen.",
      endBadgeLabel: "HOME",
      steps: [
        {
          id: "step-1",
          title: "Ingredient Selection",
          description: "Carefully sourcing 100% natural raw spices from trusted regional suppliers.",
          imageUrl: "/images/about1.jpeg",
          imageAlt: "Ingredient Selection",
        },
        {
          id: "step-2",
          title: "Cleaning & Sorting",
          description: "Raw spices are thoroughly cleaned to remove impurities and sorted for quality.",
          imageUrl: "/images/about2.jpeg",
          imageAlt: "Cleaning & Sorting",
        },
        {
          id: "step-3",
          title: "Roasting & Grinding",
          description: "Selected spices are roasted and finely ground using traditional methods for rich flavor.",
          imageUrl: "/images/about3.jpeg",
          imageAlt: "Roasting & Grinding",
        },
        {
          id: "step-4",
          title: "Quality Assurance",
          description: "Each batch undergoes strict quality testing.",
          imageUrl: "/images/about4.jpeg",
          imageAlt: "Quality Assurance",
        },
        {
          id: "step-5",
          title: "Packaging & Delivery",
          description: "Sealed for freshness and delivered to stores.",
          imageUrl: "/images/about5.jpeg",
          imageAlt: "Packaging & Delivery",
        },
      ],
    },
  },
  {
    id: "about:mission_vision",
    pageRoute: "about",
    sectionKey: "mission_vision",
    label: "Mission and Vision",
    displayOrder: 2,
    visible: true,
    data: {
      heading: "Mission and Vision",
      subtitle:
        "Driven by quality, rooted in tradition, and committed to bringing authentic flavors to every kitchen.",
      visionTitle: "Our Vision",
      visionDescription:
        "To deliver high quality, authentic spice products that bring taste and wellness into every household, while supporting sustainable farming practices and staying true to traditional roots.",
      missionTitle: "Our Mission",
      missionDescription:
        "To be a leading brand in the spice industry, recognized for our commitment to purity, innovation, and customer satisfaction, expanding our reach globally while maintaining quality.",
    },
  },
  {
    id: "about:promise",
    pageRoute: "about",
    sectionKey: "promise",
    label: "Our Promise to You",
    displayOrder: 3,
    visible: true,
    data: {
      heading: "Our Promise to You",
      imageUrl: "/images/about-last.jpeg",
      imageAlt: "Our Promise to You - Jyoti Foods founder and product selection",
      paragraphs: [
        "At Jyoti Foods, we are committed to delivering premium quality spices made from carefully selected ingredients. Every product is crafted with precision to preserve its natural freshness, rich aroma, and authentic taste.",
        "From sourcing to packaging, we maintain strict quality and hygiene standards to ensure every pack brings confidence, flavor, and tradition to your kitchen.",
      ],
    },
  },

  // TESTIMONIALS
  {
    id: "testimonials:hero",
    pageRoute: "testimonials",
    sectionKey: "hero",
    label: "Testimonials Hero Banner",
    displayOrder: 0,
    visible: true,
    data: {
      srTitle: "Customer Testimonials",
      imageUrl: "/images/testimonials/top.jpeg",
      imageAlt: "Freshly prepared Jyoti Foods spices in a home kitchen",
    },
  },
  {
    id: "testimonials:carousel",
    pageRoute: "testimonials",
    sectionKey: "carousel",
    label: "Testimonials Carousel Heading",
    displayOrder: 1,
    visible: true,
    data: {
      heading: "What Our Clients Say About Us",
    },
  },
  {
    id: "testimonials:featured",
    pageRoute: "testimonials",
    sectionKey: "featured",
    label: "Featured Customer Story Image",
    displayOrder: 2,
    visible: true,
    data: {
      srHeading: "Featured customer story",
      imageUrl: "/images/testimonials/jyoti.jpeg",
      imageAlt: "Jyoti Foods masala collection",
    },
  },
  {
    id: "testimonials:cta",
    pageRoute: "testimonials",
    sectionKey: "cta",
    label: "Share Your Review CTA",
    displayOrder: 3,
    visible: true,
    data: {
      heading: "Have You Tried Jyoti Foods?",
      description:
        "Share your experience and let us know how Jyoti brings flavor to your kitchen.",
      ctaLabel: "Share Your Review",
      ctaHref: "/contact",
      imageUrl: "/images/testimonials/kanxiii.png",
      imageAlt: "Jyoti Foods founder presenting the masala collection",
    },
  },

  // CONTACT
  {
    id: "contact:banner",
    pageRoute: "contact",
    sectionKey: "banner",
    label: "Contact Banner & Heading",
    displayOrder: 0,
    visible: true,
    data: {
      heading: "Contact Us",
      imageUrl: "/images/contactus.jpeg",
      imageAlt: "Sunaulo Jyoti Spices Collection",
    },
  },
  {
    id: "contact:form",
    pageRoute: "contact",
    sectionKey: "form",
    label: "Contact Form Labels & Topics",
    displayOrder: 1,
    visible: true,
    data: {
      firstNamePlaceholder: "First Name *",
      lastNamePlaceholder: "Last Name *",
      emailPlaceholder: "Email *",
      phonePlaceholder: "Phone Number *",
      helpTopicLabel: "How can we help you?",
      helpTopicPlaceholder: "Select any option",
      helpTopics: [
        "Product Inquiry",
        "Bulk / Wholesale Order",
        "Distributorship Opportunity",
        "Feedback & Suggestions",
        "General Support",
      ],
      submitLabel: "Submit",
      submittingLabel: "Submitting...",
      successTitle: "Message sent",
      successMessage: "Thank you for reaching out — our team will get back to you soon.",
      errorMessage: "Could not send your message. Please check your connection and try again.",
      subjectLine: "New inquiry from Sunaulo Jyoti website",
      fromName: "Sunaulo Jyoti Website",
    },
  },
  {
    id: "contact:map",
    pageRoute: "contact",
    sectionKey: "map",
    label: "Google Maps Embed",
    displayOrder: 2,
    visible: true,
    data: {
      embedUrl:
        "https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d6423.60343108423!2d84.4027007!3d27.6584982!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3994fbb65349f5e7%3A0x597058fb32bab291!2sJyoti%20Food%20Products!5e1!3m2!1sen!2snp!4v1789567644027!5m2!1sen!2snp",
      title: "Jyoti Food Products location on Google Maps",
    },
  },

  // HELP & FAQ
  {
    id: "help-faq:header",
    pageRoute: "help-faq",
    sectionKey: "header",
    label: "Help & FAQ Header",
    displayOrder: 0,
    visible: true,
    data: {
      badge: "Customer Support",
      title: "Help & Frequently Asked Questions",
      lastUpdated: "2083/06/26 B.S.",
      introParagraphs: [
        "Welcome to Jyoti Foods, Sunaulo Jyoti's home for spices and masala products. We are here to help you learn about our products, place an order, understand storage instructions, and get assistance with your purchase.",
        "For product enquiries, orders, wholesale enquiries, or feedback, please contact our team using the details provided below.",
      ],
    },
  },
  {
    id: "help-faq:support",
    pageRoute: "help-faq",
    sectionKey: "support",
    label: "Support Call-to-Action Card",
    displayOrder: 1,
    visible: true,
    data: {
      heading: "Contact Us",
      description:
        'For product safety complaints, please clearly mention "Product Quality Complaint" in your message. We appreciate your trust in Jyoti Foods and welcome your questions, feedback, and suggestions.',
      whatsappCtaLabel: "Chat on WhatsApp",
      whatsappMessage: "Hello Jyoti Foods, I have an enquiry about your products.",
      emailCtaLabel: "Send an Email",
      contactFormCtaLabel: "Go to Contact Form →",
    },
  },

  // PRIVACY POLICY
  {
    id: "privacy-policy:document",
    pageRoute: "privacy-policy",
    sectionKey: "document",
    label: "Privacy Policy Document",
    displayOrder: 0,
    visible: true,
    data: SEED_PRIVACY_POLICY as unknown as Record<string, unknown>,
  },

  // TERMS & CONDITIONS
  {
    id: "terms-and-conditions:document",
    pageRoute: "terms-and-conditions",
    sectionKey: "document",
    label: "Terms & Conditions Document",
    displayOrder: 0,
    visible: true,
    data: SEED_TERMS_AND_CONDITIONS as unknown as Record<string, unknown>,
  },
];

export interface SeedTestimonial {
  id: string;
  isFeatured: boolean;
  displayOrder: number;
  data: TestimonialData;
}

export const SEED_TESTIMONIALS: SeedTestimonial[] = [
  {
    id: "test-anisha-karki",
    isFeatured: false,
    displayOrder: 0,
    data: {
      name: "Anisha Karki",
      location: "Chitwan",
      avatarUrl: null,
      rating: 5,
      quote:
        "Fresh, flavorful, and perfect for everyday cooking. I especially love the Mix Masala. Can't wait to try new products from Jyoti store.",
      date: null,
    },
  },
  {
    id: "test-rajkumar-shrestha",
    isFeatured: false,
    displayOrder: 1,
    data: {
      name: "Rajkumar Shrestha",
      location: "Narayanghat",
      avatarUrl: null,
      rating: 5,
      quote:
        "The Chiya Masala gives my tea such a lovely aroma. It has become my favorite. Thank you Jyoti store.",
      date: null,
    },
  },
  {
    id: "test-anu-poudel",
    isFeatured: false,
    displayOrder: 2,
    data: {
      name: "Anu Poudel",
      location: "Kathmandu",
      avatarUrl: null,
      rating: 5,
      quote:
        "Good quality spices with a rich and authentic taste. Definitely recommended. Forever my fav store.",
      date: null,
    },
  },
  {
    id: "test-sabina-rai",
    isFeatured: false,
    displayOrder: 3,
    data: {
      name: "Sabina Rai",
      location: "Lalitpur",
      avatarUrl: null,
      rating: 5,
      quote:
        "The turmeric powder is bright and fragrant with none of the chalky aftertaste. You can taste the difference in every dish.",
      date: null,
    },
  },
  {
    id: "test-featured-anisha",
    isFeatured: true,
    displayOrder: 0,
    data: {
      name: "Anisha Karki",
      location: "Chitwan",
      avatarUrl: null,
      rating: 5,
      quote:
        "We recently ordered Jyoti's Mix Masala, and our whole family absolutely loved it! The aroma is amazing, and it adds just the right amount of flavor to our everyday curries and dishes. It has definitely become a regular in our kitchen.",
      date: "May 5, 2025",
    },
  },
];

export const SEED_SITE_SETTINGS: SiteSettingsData = {
  brandName: "Sunaulo Jyoti",
  companyName: "Jyoti Food Product",
  logoUrl: "/images/logo.png",
  logoAlt: "Sunaulo Jyoti",
  phoneDisplay: DEFAULT_PHONE_DISPLAY,
  whatsappDigits: DEFAULT_WHATSAPP_DIGITS,
  whatsappDefaultMessage: "Hey, I would like to know about some of your products",
  email: DEFAULT_EMAIL,
  address: "Bharatpur-05, Chitwan, Nepal",
  websiteUrl: DEFAULT_WEBSITE_URL,
  headerNavLinks: [
    { label: "Home", href: "/" },
    { label: "About Us", href: "/about" },
    { label: "Products", href: "/products" },
    { label: "Testimonials", href: "/testimonials" },
    { label: "Contact Us", href: "/contact" },
  ],
  headerCtaLabel: "Shop Now",
  headerCtaHref: "/products",
  footerDescription:
    "Sunaulo Jyoti has been crafting premium quality spices in Chitwan since 2008 — pure, natural, and full of authentic Nepali flavor.",
  footerCompanyHeading: "Company",
  footerCompanyLinks: [
    { label: "Home", href: "/" },
    { label: "About Us", href: "/about" },
    { label: "Products", href: "/products" },
    { label: "Contact Us", href: "/contact" },
  ],
  footerExploreHeading: "Explore",
  footerExploreLinks: [
    { label: "Testimonials", href: "/testimonials" },
    { label: "Help & FAQ", href: "/help-faq" },
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Terms & Conditions", href: "/terms-and-conditions" },
  ],
  footerContactHeading: "Get in Touch",
  socialLinks: [
    {
      platform: "instagram",
      label: "Instagram",
      href: "https://www.instagram.com/jyotifoodproduct_/",
    },
    {
      platform: "facebook",
      label: "Facebook",
      href: "https://www.facebook.com/share/14uUdRS1MSz/",
    },
    {
      platform: "tiktok",
      label: "TikTok",
      href: "https://www.tiktok.com/@jyoti.food.produc",
    },
  ],
  // Preserved verbatim per specification — flagged in admin UI for owner legal review
  copyrightText: "© 2026 Jyoti LLC. All rights reserved.",
  developerCreditLabel: "Designed & Developed by",
  developerName: "DX Studio",
  developerUrl: "https://dxcreativestudio.vercel.app/",
  developerLogoUrl: "/images/dxstudio.png",
  preloaderEnabled: true,
  preloaderTitle: "SUNAULO JYOTI",
  preloaderSubtitle: "Authentic Nepali Spices • Est. 2008",
  preloaderEnterWithSoundLabel: "Enter with experience",
  preloaderEnterMutedLabel: "Enter without Sound",
  preloaderSkipLabel: "Skip directly to website",
  preloaderVideoUrl: "/Pre Loader/trial 4.mp4",
  audioEnabled: true,
  audioTrackUrl: "/Music/ambient-passing.mp3",
  audioButtonLabel: "Music",
  seoByRoute: {
    home: {
      title: "Sunaulo Jyoti | Authentic Nepali Spices",
      description:
        "Bringing authentic flavor to every kitchen. Premium, hygienically processed spice powders and masala blends from Sunaulo Jyoti.",
      ogImage: "/images/Heroproducts1.png",
    },
    products: {
      title: "Products | Sunaulo Jyoti",
      description:
        "Browse our complete range of freshly packed, authentic Jyoti spices, salts and masala blends.",
      ogImage: "/images/Product Img/Mix Masala.png",
    },
    about: {
      title: "About Us | Sunaulo Jyoti",
      description:
        "Since 2008, Jyoti Foods has been committed to bringing pure spices and authentic flavors to every household.",
      ogImage: "/images/top-about.jpeg",
    },
    testimonials: {
      title: "Testimonials | Sunaulo Jyoti",
      description:
        "Read what customers across Nepal say about Jyoti Foods spices, salts and masala blends, and share your own experience.",
      ogImage: "/images/testimonials/top.jpeg",
    },
    contact: {
      title: "Contact Us | Sunaulo Jyoti",
      description:
        "Contact Jyoti Food Product / Sunaulo Jyoti for product inquiries, wholesale orders, distributorship, and customer support.",
      ogImage: "/images/contactus.jpeg",
    },
    "help-faq": {
      title: "Help & FAQ | Jyoti Foods",
      description:
        "Find answers to frequently asked questions about Jyoti Foods spices, masala blends, orders, delivery, storage, and customer support in Nepal.",
      ogImage: null,
    },
    "privacy-policy": {
      title: "Privacy Policy | Jyoti Foods",
      description:
        "Privacy Policy for Jyoti Foods / Sunaulo Jyoti detailing how we collect, use, and protect personal information under applicable laws of Nepal.",
      ogImage: null,
    },
    "terms-and-conditions": {
      title: "Terms & Conditions | Jyoti Foods",
      description:
        "Terms and Conditions governing the use of Sunaulo Jyoti website and ordering services under applicable consumer protection and commerce laws of Nepal.",
      ogImage: null,
    },
  },
};
