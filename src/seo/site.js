// Single source of truth for SEO: page meta, company/founder facts, FAQ content
// and JSON-LD builders. Plain JS (no JSX) so the build-time prerender script
// (scripts/prerender-seo.mjs) can import it in Node as well as the React app.

export const SITE_URL = 'https://glomaint.com';
export const SITE_NAME = 'Gloma International';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/assets/og-image.png`;

// Search Console / Bing Webmaster Tools HTML-tag verification codes. Paste only
// the content="..." value each tool gives you; empty values are skipped.
// (DNS TXT verification is preferred and needs no code change.)
export const SITE_VERIFICATION = {
  google: '',
  bing: '',
};

// Keep identical to the Business Registration (BR) certificate and the Meta
// business portfolio: Meta compares them during verification.
export const COMPANY = {
  legalName: 'Gloma International Private Limited',
  brand: 'Gloma International',
  address: 'No 15/1/8, Mathagoda Junction, Pannipitiya, Kottawa, Sri Lanka',
  phone: '011 711 0174',
  phoneE164: '+94117110174',
  whatsappE164: '+94770654639',
  email: 'info@glomaint.com',
  website: SITE_URL,
  hours: 'Mon – Fri: 9:00 AM – 6:00 PM',
  logo: `${SITE_URL}/assets/logo.png`,
  description:
    'Gloma International Private Limited is a Sri Lanka-based technology and business transformation company. ' +
    'It delivers web development, mobile apps, IT solutions, content creation, social media management and ' +
    'advertising & branding, and runs a Digital Business Ecosystem that helps individuals and SMEs launch, ' +
    'operate and scale online businesses.',
  services: [
    'Web Development',
    'Mobile App Development',
    'IT Solutions',
    'Content Creation',
    'Social Media Management',
    'Advertising & Branding',
    'AI Customer Support (GlomaMind)',
  ],
  sameAs: [
    'https://www.facebook.com/profile.php?id=61552153765925',
    'https://www.youtube.com/@glomauniversity',
  ],
};

export const FOUNDER = {
  name: 'Chathura Laknath Pallewatte',
  honorific: 'Mr.',
  jobTitle: 'Founder & CEO',
  roles: ['Founder', 'Chief Executive Officer', 'Managing Director'],
  image: `${SITE_URL}/assets/founder.png`,
  path: '/founder',
  summary:
    'A creative entrepreneur and digital strategist specializing in transforming innovative ideas into ' +
    'high-impact commercial ventures.',
  bio: [
    'Chathura Laknath Pallewatte is the Founder, CEO and Managing Director of Gloma International Private Limited, ' +
      'a Sri Lanka-based technology and business transformation company.',
    'Under Chathura\'s leadership, Gloma International built a Digital Business Ecosystem ' +
      'that lets individuals and small and medium enterprises launch, operate and scale online businesses with ' +
      'minimal capital and operational risk.',
    'The vision set for the company is to become a global leader in digital empowerment, using AI and advanced web ' +
      'technologies to create a new generation of self-reliant entrepreneurs and globally competitive digital brands. ' +
      'That vision drives products such as GlomaMind, an AI customer-support platform for WhatsApp and Telegram.',
  ],
  knowsAbout: [
    'Digital strategy',
    'Entrepreneurship',
    'Digital business transformation',
    'Branding',
    'E-commerce',
    'Artificial intelligence for business',
  ],
  // Add the founder's public profiles (LinkedIn, Facebook, X, etc.) here — they
  // are what lets search engines and AI assistants connect the name to this site.
  sameAs: [],
};

export const FAQS = [
  {
    q: 'What is Gloma International?',
    a: 'Gloma International Private Limited is a Sri Lanka-based technology and business transformation company. ' +
      'It is a full-service digital agency offering web development, mobile apps, IT solutions, content creation, ' +
      'social media management and advertising & branding, all under one roof.',
  },
  {
    q: 'Who founded Gloma International?',
    a: 'Gloma International was founded by Chathura Laknath Pallewatte, who leads the company as Founder, CEO and ' +
      'Managing Director.',
  },
  {
    q: 'Where is Gloma International located?',
    a: `Our office is at ${COMPANY.address}. We work with clients across Sri Lanka and internationally.`,
  },
  {
    q: 'What services does Gloma International offer?',
    a: 'Web development, mobile app development (native and cross-platform), IT solutions and systems integration, ' +
      'content creation, social media management, advertising & branding, and GlomaMind AI customer support for ' +
      'WhatsApp and Telegram.',
  },
  {
    q: 'Do you work with clients outside Sri Lanka?',
    a: 'Yes. Gloma International has delivered 300+ projects for 120+ clients in more than 15 countries.',
  },
  {
    q: 'What is GlomaMind?',
    a: 'GlomaMind is an AI customer-support platform built by Gloma International. Businesses connect their WhatsApp ' +
      'Business number or Telegram bot, upload their own information, and an assistant answers customer questions ' +
      '24/7 in English, Sinhala and Singlish, handing over to staff when it is unsure.',
  },
  {
    q: 'How does a project with Gloma International work?',
    a: 'Three steps: we strategize with you and pick the service package that fits your goals, our specialists ' +
      'build and polish the work, and then we refine it with you and focus on scaling results.',
  },
  {
    q: 'How much does a website or app cost?',
    a: 'Pricing depends on the scope of the project. We focus on affordable, high-quality work for businesses of ' +
      'every size. Contact us with your requirements for a quote.',
  },
  {
    q: 'How can I contact Gloma International?',
    a: `Call ${COMPANY.phone}, WhatsApp +94 77 065 4639, email ${COMPANY.email}, or use the contact form at ` +
      `${SITE_URL}/contact. Our working hours are Monday to Friday, 9:00 AM to 6:00 PM (Sri Lanka time).`,
  },
  {
    q: 'How do I request deletion of my data?',
    a: `Follow the steps on our Data Deletion page at ${SITE_URL}/data-deletion, or email ${COMPANY.email}.`,
  },
];

// Every public, indexable route. Drives <head> tags at runtime, the prerendered
// HTML files and sitemap.xml.
export const ROUTES = [
  {
    path: '/',
    title: 'Gloma International — Web, Branding & Digital Solutions',
    description:
      'Gloma International is a Sri Lanka-based digital agency delivering web development, mobile apps, IT solutions, ' +
      'content creation, social media management, and advertising & branding.',
    priority: '1.0',
    changefreq: 'weekly',
  },
  {
    path: '/about',
    title: 'About Us — Gloma International',
    description:
      'Gloma International Private Limited is a Sri Lanka-based technology and business transformation company ' +
      'building a Digital Business Ecosystem for entrepreneurs and SMEs.',
    priority: '0.8',
    changefreq: 'monthly',
  },
  {
    path: '/founder',
    title: 'Chathura Laknath Pallewatte — Founder & CEO | Gloma International',
    description:
      'Chathura Laknath Pallewatte is the Founder, CEO and Managing Director of Gloma International, a creative ' +
      'entrepreneur and digital strategist from Sri Lanka.',
    ogType: 'profile',
    priority: '0.8',
    changefreq: 'monthly',
  },
  {
    path: '/services',
    title: 'Services — Gloma International',
    description:
      'Web development, mobile apps, IT solutions, content creation, social media management and advertising & ' +
      'branding from Gloma International.',
    priority: '0.9',
    changefreq: 'monthly',
  },
  {
    path: '/works',
    title: 'Our Works — Gloma International',
    description: 'Selected web, branding and social media projects delivered by Gloma International.',
    priority: '0.7',
    changefreq: 'monthly',
  },
  {
    path: '/reviews',
    title: 'Client Reviews — Gloma International',
    description: 'What clients say about working with Gloma International.',
    priority: '0.6',
    changefreq: 'monthly',
  },
  {
    path: '/faq',
    title: 'Frequently Asked Questions — Gloma International',
    description:
      'Answers to common questions about Gloma International: who we are, our founder, services, pricing, ' +
      'GlomaMind and how to get in touch.',
    priority: '0.7',
    changefreq: 'monthly',
  },
  {
    path: '/contact',
    title: 'Contact Us — Gloma International',
    description: `Contact Gloma International: call ${COMPANY.phone}, email ${COMPANY.email}, or visit us in Pannipitiya, Sri Lanka.`,
    priority: '0.8',
    changefreq: 'yearly',
  },
  {
    path: '/glomamind',
    title: 'GlomaMind — AI Customer Support for WhatsApp | Gloma International',
    description:
      'GlomaMind answers customer questions on WhatsApp and Telegram 24/7 using your own business information, in ' +
      'English, Sinhala and Singlish.',
    priority: '0.8',
    changefreq: 'monthly',
  },
  {
    path: '/privacy-policy',
    title: 'Privacy Policy — Gloma International',
    description: 'How Gloma International Private Limited collects, uses and protects personal information.',
    priority: '0.3',
    changefreq: 'yearly',
  },
  {
    path: '/terms',
    title: 'Terms & Conditions — Gloma International',
    description: 'Terms and conditions for using Gloma International websites and services.',
    priority: '0.3',
    changefreq: 'yearly',
  },
  {
    path: '/data-deletion',
    title: 'Data Deletion — Gloma International',
    description: 'How to request deletion of your data from Gloma International and GlomaMind.',
    priority: '0.3',
    changefreq: 'yearly',
  },
];

export function findRoute(pathname) {
  const clean = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  return ROUTES.find((r) => r.path === clean);
}

export const absUrl = (path) => (path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`);

// ---------- JSON-LD ----------

const ORG_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const FOUNDER_ID = `${SITE_URL}/founder#person`;

export function organizationSchema() {
  return {
    '@type': 'Organization',
    '@id': ORG_ID,
    name: COMPANY.brand,
    legalName: COMPANY.legalName,
    alternateName: 'Gloma',
    url: `${SITE_URL}/`,
    logo: { '@type': 'ImageObject', url: COMPANY.logo },
    image: COMPANY.logo,
    description: COMPANY.description,
    email: COMPANY.email,
    telephone: COMPANY.phoneE164,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'No 15/1/8, Mathagoda Junction',
      addressLocality: 'Pannipitiya',
      addressRegion: 'Western Province',
      addressCountry: 'LK',
    },
    founder: { '@id': FOUNDER_ID },
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'customer service',
        telephone: COMPANY.phoneE164,
        email: COMPANY.email,
        areaServed: 'Worldwide',
        availableLanguage: ['English', 'Sinhala'],
      },
      {
        '@type': 'ContactPoint',
        contactType: 'sales',
        telephone: COMPANY.whatsappE164,
        url: 'https://wa.me/94770654639',
        availableLanguage: ['English', 'Sinhala'],
      },
    ],
    knowsAbout: COMPANY.services,
    sameAs: COMPANY.sameAs,
  };
}

export function personSchema() {
  return {
    '@type': 'Person',
    '@id': FOUNDER_ID,
    name: FOUNDER.name,
    honorificPrefix: FOUNDER.honorific,
    jobTitle: FOUNDER.jobTitle,
    description: FOUNDER.summary,
    image: FOUNDER.image,
    url: absUrl(FOUNDER.path),
    worksFor: { '@id': ORG_ID },
    knowsAbout: FOUNDER.knowsAbout,
    nationality: { '@type': 'Country', name: 'Sri Lanka' },
    ...(FOUNDER.sameAs.length ? { sameAs: FOUNDER.sameAs } : {}),
  };
}

export function websiteSchema() {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: `${SITE_URL}/`,
    name: SITE_NAME,
    publisher: { '@id': ORG_ID },
    inLanguage: 'en',
  };
}

export function faqSchema() {
  return {
    '@type': 'FAQPage',
    '@id': `${SITE_URL}/faq#faq`,
    mainEntity: FAQS.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}

function breadcrumbSchema(route) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: route.title.split(' — ')[0].split(' | ')[0], item: absUrl(route.path) },
    ],
  };
}

// The JSON-LD graph for one route. Organization, WebSite and the founder Person
// are on every page so any entry point carries the full entity picture.
export function schemaGraphFor(route) {
  const graph = [organizationSchema(), websiteSchema(), personSchema()];
  if (route.path === '/founder') {
    graph.push({
      '@type': 'ProfilePage',
      '@id': `${absUrl(route.path)}#webpage`,
      url: absUrl(route.path),
      name: route.title,
      mainEntity: { '@id': FOUNDER_ID },
      isPartOf: { '@id': WEBSITE_ID },
    });
  } else if (route.path === '/about') {
    graph.push({
      '@type': 'AboutPage',
      '@id': `${absUrl(route.path)}#webpage`,
      url: absUrl(route.path),
      name: route.title,
      mainEntity: { '@id': ORG_ID },
      isPartOf: { '@id': WEBSITE_ID },
    });
  } else if (route.path === '/faq') {
    graph.push(faqSchema());
  }
  if (route.path !== '/') graph.push(breadcrumbSchema(route));
  return { '@context': 'https://schema.org', '@graph': graph };
}
