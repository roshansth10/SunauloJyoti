import type {
  LegalDocumentData,
  RichTextBlock,
} from "@/lib/content/types";

export interface SeedFaqGroup {
  id: string;
  slug: string;
  title: string;
  displayOrder: number;
  items: {
    id: string;
    displayOrder: number;
    question: string;
    blocks: RichTextBlock[];
  }[];
}

export const SEED_FAQ_GROUPS: SeedFaqGroup[] = [
  {
    id: "faq-group-about",
    slug: "about-jyoti-foods",
    title: "About Jyoti Foods",
    displayOrder: 0,
    items: [
      {
        id: "faq-what-is-jyoti-foods",
        displayOrder: 0,
        question: "What is Jyoti Foods?",
        blocks: [
          {
            type: "paragraph",
            runs: [
              {
                text: "Jyoti Foods is a Nepali spice and masala brand offering products for everyday cooking, traditional recipes, snacks, and beverages. Our product range includes Chilli Masala, Chatpat Masala, Special Meat Masala, Chiya Masala, Mix Masala, Turmeric Powder, and other products listed on our website.",
              },
            ],
          },
        ],
      },
      {
        id: "faq-where-located",
        displayOrder: 1,
        question: "Where is Jyoti Foods located?",
        blocks: [
          {
            type: "paragraph",
            runs: [
              {
                text: "Our website lists our location as Bharatpur-05, Chitwan, Nepal. Please contact us before visiting the manufacturing facility to confirm visitor access and business hours.",
              },
            ],
          },
        ],
      },
      {
        id: "faq-what-products",
        displayOrder: 2,
        question: "What products do you offer?",
        blocks: [
          {
            type: "paragraph",
            runs: [{ text: "Our product range may include:" }],
          },
          {
            type: "bullet_list",
            items: [
              [{ text: "Chilli Masala" }],
              [{ text: "Chatpat Masala" }],
              [{ text: "Special Meat Masala" }],
              [{ text: "Chiya Masala" }],
              [{ text: "Mix Masala" }],
              [{ text: "Turmeric Powder" }],
              [{ text: "Other spices and masala products announced on our website" }],
            ],
          },
          {
            type: "paragraph",
            runs: [
              { text: "Availability, packaging sizes, and product specifications may vary. Check the relevant " },
              { text: "product page", href: "/products", external: false },
              { text: " or contact us for current information." },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "faq-group-ingredients",
    slug: "products-and-ingredients",
    title: "Products and Ingredients",
    displayOrder: 1,
    items: [
      {
        id: "faq-find-ingredients",
        displayOrder: 0,
        question: "How can I find the ingredients of a product?",
        blocks: [
          {
            type: "paragraph",
            runs: [
              {
                text: "Check the product packaging and product-specific information published on our website. If you need clarification about ingredients, contact us with the product name and packaging details.",
              },
            ],
          },
        ],
      },
      {
        id: "faq-vegetarian-vegan",
        displayOrder: 1,
        question: "Are Jyoti Foods products suitable for vegetarians or vegans?",
        blocks: [
          {
            type: "paragraph",
            runs: [
              {
                text: "Suitability depends on the specific product and its ingredients. Check the ingredient declaration and relevant product-specific information rather than assuming that every masala blend is suitable for every diet.",
              },
            ],
          },
        ],
      },
      {
        id: "faq-allergens",
        displayOrder: 2,
        question: "Do your products contain allergens?",
        blocks: [
          {
            type: "paragraph",
            runs: [
              {
                text: "Review the ingredient and allergen information on the product label. If you have a food allergy or sensitivity, contact us before consuming the product. Do not consume a product if its ingredients are unclear or the label indicates an ingredient you need to avoid.",
              },
            ],
          },
        ],
      },
      {
        id: "faq-store-masala",
        displayOrder: 3,
        question: "How should I store masala products?",
        blocks: [
          {
            type: "paragraph",
            runs: [
              {
                text: "Unless the product label provides different instructions, store spices in a cool, dry place away from direct sunlight, heat, moisture, and strong odours. Keep the package tightly closed after opening and use a clean, dry spoon.",
              },
            ],
          },
        ],
      },
      {
        id: "faq-shelf-life",
        displayOrder: 4,
        question: "How long do your products remain fresh?",
        blocks: [
          {
            type: "paragraph",
            runs: [
              {
                text: "Check the best-before or expiry information printed on the individual package. Shelf life depends on the particular product and packaging. Do not consume products beyond their stated expiry date or if their packaging appears damaged, contaminated, or tampered with.",
              },
            ],
          },
        ],
      },
      {
        id: "faq-authentic-product",
        displayOrder: 5,
        question: "How can I identify an authentic Jyoti Foods product?",
        blocks: [
          {
            type: "paragraph",
            runs: [
              {
                text: "Purchase from authorised or trusted sellers where possible. Check the brand name, packaging integrity, product label, batch details, manufacturing information, and applicable dates. If you suspect a counterfeit or tampered product, contact us with photographs and purchase details.",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "faq-group-orders",
    slug: "orders-and-payments",
    title: "Orders and Payments",
    displayOrder: 2,
    items: [
      {
        id: "faq-place-order",
        displayOrder: 0,
        question: "How can I place an order?",
        blocks: [
          {
            type: "paragraph",
            runs: [
              {
                text: "Use the ordering link provided on the relevant product page or contact us through our official WhatsApp number. Confirm the product, quantity, total price, delivery charge, delivery address, and expected delivery time before finalising your order.",
              },
            ],
          },
        ],
      },
      {
        id: "faq-bulk-order",
        displayOrder: 1,
        question: "Can I place a bulk or wholesale order?",
        blocks: [
          {
            type: "paragraph",
            runs: [
              {
                text: "You may contact us to enquire about bulk purchases, retailer supply, distribution, or business partnerships. Pricing, minimum order quantities, availability, and delivery arrangements must be confirmed directly with our team.",
              },
            ],
          },
        ],
      },
      {
        id: "faq-payment-methods",
        displayOrder: 2,
        question: "Which payment methods are accepted?",
        blocks: [
          {
            type: "paragraph",
            runs: [
              {
                text: "Confirm the payment methods currently available when placing your order. Do not send money to an account or wallet unless the payment instructions have been verified through our official contact channels.",
              },
            ],
          },
        ],
      },
      {
        id: "faq-order-confirmation",
        displayOrder: 3,
        question: "Will I receive an order confirmation?",
        blocks: [
          {
            type: "paragraph",
            runs: [
              {
                text: "Where applicable, our team will confirm the order details through the communication channel used to place the order. Keep your order confirmation, receipt, or transaction reference for future enquiries.",
              },
            ],
          },
        ],
      },
      {
        id: "faq-change-cancel-order",
        displayOrder: 4,
        question: "Can I change or cancel an order?",
        blocks: [
          {
            type: "paragraph",
            runs: [
              {
                text: "Contact us as soon as possible with your order details. We will confirm whether a change or cancellation is possible based on the order's preparation, dispatch, and delivery status, subject to applicable consumer law.",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "faq-group-delivery",
    slug: "delivery-and-returns",
    title: "Delivery and Returns",
    displayOrder: 3,
    items: [
      {
        id: "faq-deliver-outside-chitwan",
        displayOrder: 0,
        question: "Do you deliver outside Chitwan?",
        blocks: [
          {
            type: "paragraph",
            runs: [
              {
                text: "Delivery availability depends on the destination, order size, and current delivery arrangements. Contact us to confirm availability and applicable charges.",
              },
            ],
          },
        ],
      },
      {
        id: "faq-delivery-time",
        displayOrder: 1,
        question: "How long does delivery take?",
        blocks: [
          {
            type: "paragraph",
            runs: [
              {
                text: "Delivery time depends on the delivery location, product availability, order confirmation, and transport arrangements. Our team will provide an estimated delivery time when confirming your order.",
              },
            ],
          },
        ],
      },
      {
        id: "faq-damaged-product",
        displayOrder: 2,
        question: "What should I do if I receive a damaged, incorrect, or defective product?",
        blocks: [
          {
            type: "paragraph",
            runs: [
              {
                text: "Contact us promptly. Provide your order details, photographs of the product and packaging, and the batch number or other relevant label information. We will review the complaint and explain the appropriate remedy in accordance with the circumstances and applicable law.",
              },
            ],
          },
        ],
      },
      {
        id: "faq-return-product",
        displayOrder: 3,
        question: "Can I return a product?",
        blocks: [
          {
            type: "paragraph",
            runs: [
              {
                text: "Contact our team before returning an item. Return, replacement, and refund requests will be assessed under applicable consumer protection laws and the circumstances of the purchase. Food-safety and hygiene considerations may affect how a return is handled, but they do not remove any remedy that the law provides.",
              },
            ],
          },
        ],
      },
      {
        id: "faq-expired-product",
        displayOrder: 4,
        question: "What if I receive an expired product?",
        blocks: [
          {
            type: "paragraph",
            runs: [
              {
                text: "Do not consume it. Keep the packaging and purchase evidence, and contact us with the product name, batch number, expiry date, and photographs.",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "faq-group-quality",
    slug: "quality-and-customer-support",
    title: "Quality and Customer Support",
    displayOrder: 4,
    items: [
      {
        id: "faq-unusual-smell",
        displayOrder: 0,
        question: "What should I do if I notice an unusual smell, colour, or texture?",
        blocks: [
          {
            type: "paragraph",
            runs: [
              {
                text: "Stop using the product and contact us. Keep the original package and batch information so that we can investigate the concern. Do not consume a product that you suspect may be contaminated or unsafe.",
              },
            ],
          },
        ],
      },
      {
        id: "faq-feedback-complaint",
        displayOrder: 1,
        question: "How can I provide feedback or make a complaint?",
        blocks: [
          {
            type: "paragraph",
            runs: [
              {
                text: "Contact us through our official contact details. Include the product name, purchase date, batch number where available, and a clear description of your concern.",
              },
            ],
          },
        ],
      },
      {
        id: "faq-distributor-partner",
        displayOrder: 2,
        question: "How can I become a distributor or retail partner?",
        blocks: [
          {
            type: "paragraph",
            runs: [
              {
                text: "Contact us with your business name, location, contact details, and the type of partnership you are interested in. Our team will discuss availability, commercial terms, and applicable requirements.",
              },
            ],
          },
        ],
      },
    ],
  },
];

export const SEED_PRIVACY_POLICY: LegalDocumentData = {
  badge: "Legal & Compliance",
  title: "Privacy Policy",
  effectiveDate: "2083/04/10 B.S.",
  lastUpdated: "2083/06/26 B.S.",
  tocTitle: "Table of Contents",
  whatsappMessage: "Hello Jyoti Foods, I have an enquiry about your products.",
  introBlocks: [
    {
      type: "paragraph",
      runs: [
        {
          text: 'Jyoti Foods, operating under the Sunaulo Jyoti brand ("Jyoti Foods," "we," "our," or "us"), respects the privacy of visitors, customers, retailers, distributors, and other individuals who contact us through our website or official communication channels.',
        },
      ],
    },
    {
      type: "paragraph",
      runs: [
        { text: "This Privacy Policy explains how we collect, use, store, disclose, and protect personal information when you visit " },
        { text: "https://jyotifoodproduct.com.np/", href: "https://jyotifoodproduct.com.np/", external: true },
        { text: ", contact us, submit an enquiry, or place an order." },
      ],
    },
    {
      type: "paragraph",
      runs: [
        {
          text: "We aim to handle personal information responsibly and in accordance with applicable laws of Nepal, including the Constitution of Nepal, 2072 (particularly Article 28), and the Privacy Act, 2075, as applicable.",
        },
      ],
    },
  ],
  sections: [
    {
      id: "section-1",
      title: "1. Information We Collect",
      blocks: [
        { type: "paragraph", runs: [{ text: "Depending on how you interact with us, we may collect the following information." }] },
        { type: "subheading", text: "Information you provide:" },
        {
          type: "bullet_list",
          items: [
            [{ text: "Name and contact details, such as telephone number and email address." }],
            [{ text: "Delivery address and order-related information, where applicable." }],
            [{ text: "Product enquiries, feedback, complaints, and messages." }],
            [{ text: "Business details provided for wholesale, retailer, or distributor enquiries." }],
            [{ text: "Order references, payment confirmations, receipts, and transaction details necessary to verify a purchase." }],
          ],
        },
        {
          type: "callout",
          title: "Important notice:",
          runs: [
            {
              text: "Please do not send passwords, banking PINs, one-time passwords, or other confidential authentication credentials to us.",
            },
          ],
        },
        { type: "subheading", text: "Technical information:" },
        {
          type: "paragraph",
          runs: [
            {
              text: "Depending on the services enabled, our hosting provider or other website service providers may process IP addresses, browser type, device information, pages visited, approximate usage data, and technical logs.",
            },
          ],
        },
        { type: "subheading", text: "Cookies and similar technologies:" },
        {
          type: "paragraph",
          runs: [
            {
              text: "Our website or its service providers may use essential cookies or similar technologies to support website functionality, security, or user preferences. Analytics or advertising technologies may be used only if they are implemented.",
            },
          ],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "You can manage available cookie settings through your browser. Disabling certain technologies may affect some website functions.",
            },
          ],
        },
      ],
    },
    {
      id: "section-2",
      title: "2. How We Use Your Information",
      blocks: [
        { type: "paragraph", runs: [{ text: "We may use personal information for legitimate business purposes, including:" }] },
        {
          type: "bullet_list",
          items: [
            [{ text: "Responding to questions and customer enquiries." }],
            [{ text: "Confirming and processing orders, where applicable." }],
            [{ text: "Arranging delivery and communicating order status." }],
            [{ text: "Responding to product-quality concerns, returns, and complaints." }],
            [{ text: "Managing wholesale and distributor enquiries." }],
            [{ text: "Maintaining business and transaction records." }],
            [{ text: "Securing and maintaining our website." }],
            [{ text: "Preventing fraud, misuse, or unauthorised activity." }],
            [{ text: "Meeting legal, regulatory, accounting, or other applicable obligations." }],
            [{ text: "Improving our products, services, and customer support." }],
          ],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "We will seek consent where required by applicable law and will not use personal information for an incompatible purpose without an appropriate legal basis.",
            },
          ],
        },
      ],
    },
    {
      id: "section-3",
      title: "3. Marketing Communications",
      blocks: [
        {
          type: "paragraph",
          runs: [
            {
              text: "We may send promotional messages, product announcements, or offers where permitted by law and, where required, with your consent.",
            },
          ],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "You may ask us to stop sending promotional communications by contacting us through our official email or WhatsApp channel. Necessary non-promotional communications relating to an existing order, a product-safety issue, or a legal obligation may continue.",
            },
          ],
        },
      ],
    },
    {
      id: "section-4",
      title: "4. WhatsApp, Payments, and Third-Party Services",
      blocks: [
        {
          type: "paragraph",
          runs: [
            {
              text: "Our website may link to WhatsApp or other third-party platforms for customer enquiries and ordering. If you use those services, the information you provide may also be processed by the relevant service provider under its own privacy terms.",
            },
          ],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "If a payment provider is used, payment processing may be subject to that provider's terms and privacy policy. We do not claim that a payment service is integrated into our website unless the integration is active.",
            },
          ],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "We do not intend to collect or store your complete card details, banking passwords, wallet PINs, or one-time passwords.",
            },
          ],
        },
      ],
    },
    {
      id: "section-5",
      title: "5. When We Share Information",
      blocks: [
        {
          type: "paragraph",
          runs: [{ text: "We may share relevant information, only to the extent reasonably necessary, with:" }],
        },
        {
          type: "bullet_list",
          items: [
            [{ text: "Delivery or courier providers, where needed to fulfil an order." }],
            [{ text: "Website hosting, maintenance, communication, or technical service providers." }],
            [{ text: "Payment service providers, where applicable." }],
            [{ text: "Professional advisers or auditors, where reasonably necessary." }],
            [{ text: "Competent authorities where disclosure is required or permitted by applicable law." }],
          ],
        },
        {
          type: "paragraph",
          runs: [{ text: "We do not sell personal information to third parties as a commercial product.", bold: true }],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "Where a service provider processes information on our behalf, we aim to use appropriate arrangements to protect that information.",
            },
          ],
        },
      ],
    },
    {
      id: "section-6",
      title: "6. Data Retention",
      blocks: [
        {
          type: "paragraph",
          runs: [
            {
              text: "We retain personal information for as long as reasonably necessary for the purpose for which it was collected, including order fulfilment, customer support, dispute resolution, security, and legal or accounting obligations.",
            },
          ],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "The retention period depends on the type of information and applicable legal requirements. When information is no longer required, we will take reasonable steps to delete it or remove identifying details, subject to applicable law and legitimate recordkeeping needs.",
            },
          ],
        },
      ],
    },
    {
      id: "section-7",
      title: "7. Data Security",
      blocks: [
        {
          type: "paragraph",
          runs: [
            {
              text: "We take reasonable technical and organisational measures to protect personal information against unauthorised access, loss, misuse, alteration, or disclosure.",
            },
          ],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "However, no internet transmission or electronic storage method can be guaranteed to be completely secure. We cannot promise absolute security, but we aim to handle personal information responsibly and address security concerns appropriately.",
            },
          ],
        },
      ],
    },
    {
      id: "section-8",
      title: "8. Your Privacy Rights",
      blocks: [
        {
          type: "paragraph",
          runs: [{ text: "Subject to applicable law and the circumstances of the request, you may contact us to:" }],
        },
        {
          type: "bullet_list",
          items: [
            [{ text: "Ask whether we hold personal information about you." }],
            [{ text: "Request access to or correction of inaccurate information." }],
            [{ text: "Ask about the purpose for which your information is being used." }],
            [{ text: "Request deletion or cessation of use where legally appropriate." }],
            [
              {
                text: "Withdraw consent where processing is based on consent, subject to applicable legal and operational requirements.",
              },
            ],
            [{ text: "Raise a concern about how your information has been handled." }],
          ],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "We may need to verify your identity before responding. Certain records may need to be retained where required by law or necessary to resolve a dispute.",
            },
          ],
        },
      ],
    },
    {
      id: "section-9",
      title: "9. Children's Privacy",
      blocks: [
        {
          type: "paragraph",
          runs: [
            {
              text: "Our website is intended for general consumers and business visitors, not specifically for children. We do not knowingly request children's personal information for unnecessary purposes.",
            },
          ],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "If you believe a child has provided personal information to us, contact us so we can review the matter and take appropriate action.",
            },
          ],
        },
      ],
    },
    {
      id: "section-10",
      title: "10. External Links",
      blocks: [
        {
          type: "paragraph",
          runs: [
            {
              text: "Our website may contain links to third-party websites or services. We do not control their privacy practices, security, or content. Please review their respective policies before sharing information with them.",
            },
          ],
        },
      ],
    },
    {
      id: "section-11",
      title: "11. Changes to This Policy",
      blocks: [
        {
          type: "paragraph",
          runs: [
            {
              text: "We may update this Privacy Policy to reflect changes in our website, business practices, services, or applicable law.",
            },
          ],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "The revised version will be published on this page with an updated revision date. Material changes will be communicated through appropriate channels where required by law.",
            },
          ],
        },
      ],
    },
    {
      id: "section-12",
      title: "12. Contact for Privacy Matters",
      blocks: [
        {
          type: "contact_card",
          businessLabel: "Jyoti Foods / Sunaulo Jyoti",
          showBusinessPrefix: false,
          showAddressPrefix: true,
          showWebsite: true,
          useGlobalContact: true,
        },
        {
          type: "paragraph",
          runs: [{ text: 'Please include "Privacy Request" in the subject line of your email.' }],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "This policy explains our privacy practices and does not limit any rights available to individuals under applicable law.",
            },
          ],
        },
      ],
    },
  ],
};

export const SEED_TERMS_AND_CONDITIONS: LegalDocumentData = {
  badge: "Legal & Terms",
  title: "Terms & Conditions",
  effectiveDate: "2083/04/10 B.S.",
  lastUpdated: "2083/06/26 B.S.",
  tocTitle: "Table of Contents",
  whatsappMessage: "Hello Jyoti Foods, I have an enquiry about your products.",
  introBlocks: [
    {
      type: "paragraph",
      runs: [
        { text: "Welcome to Jyoti Foods, operating under the Sunaulo Jyoti brand. These Terms & Conditions govern your access to and use of " },
        { text: "https://jyotifoodproduct.com.np/", href: "https://jyotifoodproduct.com.np/", external: true },
        { text: " and any enquiries or purchases made through the ordering channels offered by us." },
      ],
    },
    {
      type: "paragraph",
      runs: [
        {
          text: "By using this website, you agree to comply with these terms to the extent applicable to your use. Any statutory consumer rights remain unaffected.",
        },
      ],
    },
  ],
  sections: [
    {
      id: "section-1",
      title: "1. Business Information",
      blocks: [
        {
          type: "contact_card",
          businessLabel: "Jyoti Foods / Sunaulo Jyoti",
          showBusinessPrefix: true,
          showAddressPrefix: true,
          showWebsite: true,
          useGlobalContact: true,
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "The registered legal name, registration number, PAN/VAT details, and other legally required business particulars should be added once verified.",
            },
          ],
        },
      ],
    },
    {
      id: "section-2",
      title: "2. Website Use",
      blocks: [
        {
          type: "paragraph",
          runs: [
            {
              text: "You may use this website to learn about our products, contact our team, make enquiries, and access available ordering services.",
            },
          ],
        },
        { type: "paragraph", runs: [{ text: "You agree not to:" }] },
        {
          type: "bullet_list",
          items: [
            [{ text: "Use the website for an unlawful purpose." }],
            [{ text: "Submit false, misleading, or fraudulent information." }],
            [{ text: "Attempt to disrupt, damage, or gain unauthorised access to the website." }],
            [{ text: "Interfere with website security or other users' access." }],
            [
              {
                text: "Copy or misuse protected branding, product photographs, text, or other materials without permission, except where permitted by law.",
              },
            ],
          ],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "We may take reasonable steps to protect the website and investigate suspected misuse, subject to applicable law.",
            },
          ],
        },
      ],
    },
    {
      id: "section-3",
      title: "3. Product Information",
      blocks: [
        {
          type: "paragraph",
          runs: [
            {
              text: "We aim to provide clear and accurate product descriptions, photographs, packaging information, and usage guidance.",
            },
          ],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "Product photographs are illustrative and may differ slightly from actual packaging due to printing, display settings, or packaging updates. Such differences do not excuse material misrepresentation.",
            },
          ],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "Ingredients, net quantity, batch details, manufacturing date, expiry or best-before information, applicable prices, and other mandatory product particulars should be checked on the relevant packaging and product information.",
            },
          ],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "Where website information conflicts with mandatory product labelling or applicable law, the law and legally required product information prevail.",
            },
          ],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "We do not claim that every product is suitable for every dietary requirement. Customers with allergies or food sensitivities should review the ingredient and allergen information.",
            },
          ],
        },
      ],
    },
    {
      id: "section-4",
      title: "4. Prices and Availability",
      blocks: [
        {
          type: "paragraph",
          runs: [{ text: "Prices, packaging sizes, offers, and product availability may change from time to time." }],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "The applicable price, quantity, delivery charge, and other order conditions will be communicated through the relevant ordering channel before the order is finalised, as required by law.",
            },
          ],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "We will not knowingly use inaccurate pricing or product information to mislead customers. If a genuine error is identified before an order is completed, we will explain the issue and seek the customer's agreement to any revised terms rather than silently changing the agreed price.",
            },
          ],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "Promotional offers are subject to the specific conditions disclosed with the offer and applicable law.",
            },
          ],
        },
      ],
    },
    {
      id: "section-5",
      title: "5. Orders and Order Confirmation",
      blocks: [
        {
          type: "paragraph",
          runs: [
            {
              text: "Orders may be placed through the ordering methods currently offered on our website, including WhatsApp where available.",
            },
          ],
        },
        { type: "paragraph", runs: [{ text: "When placing an order, customers should verify:" }] },
        {
          type: "bullet_list",
          items: [
            [{ text: "Product name and packaging size." }],
            [{ text: "Quantity ordered." }],
            [{ text: "Applicable product price and total amount." }],
            [{ text: "Delivery address and contact number." }],
            [{ text: "Delivery charge and estimated delivery time." }],
            [{ text: "Payment method and relevant order conditions." }],
          ],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "An enquiry or message expressing interest does not, by itself, guarantee that an order has been accepted.",
            },
          ],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "Where an order is accepted, we will confirm its relevant details through the applicable communication channel. Required electronic-commerce disclosures, transaction records, or confirmations will be handled in accordance with applicable law.",
            },
          ],
        },
      ],
    },
    {
      id: "section-6",
      title: "6. Payment",
      blocks: [
        {
          type: "paragraph",
          runs: [
            {
              text: "Payment methods and instructions will be communicated through our official ordering channels.",
            },
          ],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "Customers should verify the recipient and payment details before making a payment. Do not share your banking password, wallet PIN, or one-time password with anyone claiming to represent Jyoti Foods.",
            },
          ],
        },
        {
          type: "paragraph",
          runs: [{ text: "Where applicable, retain your receipt, payment confirmation, and order reference." }],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "Any refund due will be handled in accordance with applicable law and the circumstances of the transaction.",
            },
          ],
        },
      ],
    },
    {
      id: "section-7",
      title: "7. Delivery",
      blocks: [
        {
          type: "paragraph",
          runs: [
            {
              text: "Delivery availability, charges, and estimated delivery times depend on the destination, order size, stock availability, and transport arrangements.",
            },
          ],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "We will communicate applicable delivery arrangements when confirming an order. Delivery estimates are not guaranteed arrival times unless expressly confirmed as such.",
            },
          ],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "If a delay, delivery failure, or other problem occurs, contact our team with your order reference. We will review the issue and discuss an appropriate solution in accordance with applicable law.",
            },
          ],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "Nothing in this section excludes any remedy that a customer is legally entitled to receive.",
              bold: true,
            },
          ],
        },
      ],
    },
    {
      id: "section-8",
      title: "8. Order Changes and Cancellations",
      blocks: [
        {
          type: "paragraph",
          runs: [
            {
              text: "If you need to change or cancel an order, contact us as soon as possible with your order reference.",
            },
          ],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "We will explain whether the requested change is possible, considering whether the order has been confirmed, prepared, dispatched, or delivered.",
            },
          ],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "Any cancellation restrictions must be consistent with applicable consumer and electronic-commerce law. This section does not remove a consumer's statutory rights.",
            },
          ],
        },
      ],
    },
    {
      id: "section-9",
      title: "9. Returns, Replacements, and Refunds",
      blocks: [
        {
          type: "paragraph",
          runs: [
            {
              text: "If you receive an incorrect, damaged, defective, expired, or otherwise non-conforming product, contact us promptly and provide the available purchase and product details.",
            },
          ],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "Depending on the circumstances and applicable law, an appropriate remedy may include a replacement, refund, or other legally required resolution.",
            },
          ],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "Please retain the original packaging and relevant batch information where possible, particularly for food-quality or safety complaints.",
            },
          ],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "For food hygiene and safety reasons, customers should contact us before returning a food product. This procedure does not restrict any return, refund, compensation, or other remedy required by law.",
            },
          ],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: 'We will assess complaints fairly and will not use a blanket "no refunds under any circumstances" rule to override statutory consumer protections.',
            },
          ],
        },
      ],
    },
    {
      id: "section-10",
      title: "10. Product Quality and Food Safety",
      blocks: [
        {
          type: "paragraph",
          runs: [
            {
              text: "We aim to supply products that meet applicable requirements for food safety, hygiene, quality, and labelling.",
            },
          ],
        },
        { type: "paragraph", runs: [{ text: "Customers should:" }] },
        {
          type: "bullet_list",
          items: [
            [{ text: "Follow storage and usage instructions on the product packaging." }],
            [{ text: "Check the relevant expiry or best-before date." }],
            [{ text: "Keep products away from moisture and contamination." }],
            [{ text: "Avoid consuming products with damaged packaging or suspected contamination." }],
            [{ text: "Contact us promptly if a product appears unsafe or does not match its description." }],
          ],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "If a product-quality or safety issue is reported, we may request the product name, batch number, packaging photographs, purchase details, and a description of the concern to investigate the matter.",
            },
          ],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "Nothing in these terms excludes legal responsibility that cannot lawfully be excluded.",
              bold: true,
            },
          ],
        },
      ],
    },
    {
      id: "section-11",
      title: "11. Wholesale and Distribution Enquiries",
      blocks: [
        {
          type: "paragraph",
          runs: [
            {
              text: "Retailers, wholesalers, and prospective distributors may contact us to discuss business opportunities.",
            },
          ],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "Wholesale prices, minimum quantities, credit terms, distribution arrangements, delivery schedules, and other commercial terms will be communicated separately and confirmed where appropriate.",
            },
          ],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "A general enquiry does not constitute a distribution agreement, agency appointment, or guarantee of supply.",
            },
          ],
        },
      ],
    },
    {
      id: "section-12",
      title: "12. Intellectual Property",
      blocks: [
        {
          type: "paragraph",
          runs: [
            {
              text: "Unless otherwise stated, website text, logos, branding, product photographs, graphics, and other original materials are owned by Jyoti Foods or used with appropriate permission.",
            },
          ],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "You may view and use the website for personal, informational, or legitimate business-enquiry purposes.",
            },
          ],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "You may not reproduce, commercially exploit, modify, or distribute protected materials without permission, except as allowed by applicable law.",
            },
          ],
        },
      ],
    },
    {
      id: "section-13",
      title: "13. Third-Party Services and Links",
      blocks: [
        {
          type: "paragraph",
          runs: [
            {
              text: "Our website may link to WhatsApp, payment services, social media platforms, delivery services, or other external websites.",
            },
          ],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "Those services may operate under separate terms, privacy policies, and security arrangements. We do not control their independent operations.",
            },
          ],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "Any transaction involving a third-party service remains subject to the applicable arrangements, without removing any responsibility that Jyoti Foods has under applicable law.",
            },
          ],
        },
      ],
    },
    {
      id: "section-14",
      title: "14. Privacy",
      blocks: [
        {
          type: "paragraph",
          runs: [
            { text: "Personal information collected through the website or our ordering channels will be handled in accordance with our " },
            { text: "Privacy Policy", href: "/privacy-policy", external: false },
            { text: " and applicable Nepalese law." },
          ],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "Please review the Privacy Policy to understand what information we may collect, how we use it, and how you may contact us regarding privacy matters.",
            },
          ],
        },
      ],
    },
    {
      id: "section-15",
      title: "15. Website Availability and Accuracy",
      blocks: [
        {
          type: "paragraph",
          runs: [
            {
              text: "We aim to keep the website available and its information accurate. However, interruptions, technical errors, maintenance, or outdated information may occasionally occur.",
            },
          ],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "We may update, modify, or discontinue website features where reasonably necessary.",
            },
          ],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "This section does not permit us to avoid legal obligations concerning product quality, consumer rights, misleading representations, or any other liability that cannot lawfully be excluded.",
            },
          ],
        },
      ],
    },
    {
      id: "section-16",
      title: "16. Limitation of Liability",
      blocks: [
        {
          type: "paragraph",
          runs: [
            {
              text: "To the extent permitted by applicable law, we are not responsible for losses caused solely by circumstances outside our reasonable control, such as independent third-party service interruptions.",
            },
          ],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "Nothing in these terms excludes or limits liability for fraud, deliberate misconduct, statutory consumer remedies, or other liability that cannot lawfully be excluded or limited.",
            },
          ],
        },
        {
          type: "paragraph",
          runs: [{ text: "Any assessment of responsibility will depend on the facts and applicable law." }],
        },
      ],
    },
    {
      id: "section-17",
      title: "17. Changes to These Terms",
      blocks: [
        {
          type: "paragraph",
          runs: [
            {
              text: "We may update these Terms & Conditions when our website, business operations, services, or applicable legal requirements change.",
            },
          ],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "The updated terms will be published on this page with a revised date. Changes will apply as permitted by law, and any separate agreement or completed transaction will be treated in accordance with its applicable terms and legal requirements.",
            },
          ],
        },
      ],
    },
    {
      id: "section-18",
      title: "18. Governing Law and Disputes",
      blocks: [
        {
          type: "paragraph",
          runs: [
            {
              text: "These terms are governed by the applicable laws of Nepal, including the Constitution of Nepal, 2072 (Article 44 on Consumer Rights), the Consumer Protection Act, 2075, Food Hygiene and Quality Act, 2081, Electronic Transactions Act, 2063, and Electronic Commerce Act, 2081, where applicable.",
            },
          ],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "If a concern arises, customers are encouraged to contact us first so that we can attempt to resolve the issue fairly.",
            },
          ],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "Nothing in these terms prevents a consumer from approaching a competent authority, consumer protection body, court, or other forum available under applicable Nepalese law.",
            },
          ],
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "Any dispute will be handled by the competent forum under the applicable legal framework.",
            },
          ],
        },
      ],
    },
    {
      id: "section-19",
      title: "19. Contact Information",
      blocks: [
        {
          type: "contact_card",
          businessLabel: "Jyoti Foods / Sunaulo Jyoti",
          showBusinessPrefix: false,
          showAddressPrefix: false,
          showWebsite: true,
          useGlobalContact: true,
        },
        {
          type: "paragraph",
          runs: [
            {
              text: "We appreciate your interest in Jyoti Foods and aim to provide clear product information and responsible customer service.",
            },
          ],
        },
      ],
    },
  ],
};
