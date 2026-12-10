import type {
  FooterLinkItem,
  NavLabelsConfig,
  SectionVisibilityConfig,
} from '../schema/index';

export interface StarterSiteSettings {
  id: string;
  siteTitle: string;
  siteDescription: string;
  brandName: string;
  brandMarkUrl: string;
  profileImageId: string | null;
  navLabels: NavLabelsConfig;
  footerText: string;
  footerLinks: FooterLinkItem[];
  contactEmailPublic: string;
  locationText: string;
  availabilityStatus: string;
  defaultTheme: 'system' | 'light' | 'dark';
  sectionVisibility: SectionVisibilityConfig;
}

export const STARTER_SITE_SETTINGS: StarterSiteSettings = {
  id: 'default',
  siteTitle: 'Brilina Dev Portfolio',
  siteDescription:
    'Software developer building responsive web applications, e-commerce experiences, and workflow automation systems.',
  brandName: 'Brilina',
  brandMarkUrl: '',
  profileImageId: null,
  navLabels: {
    home: 'Home',
    projects: 'Projects',
    about: 'About',
    services: 'Services',
    contact: 'Contact',
  },
  footerText: 'Brilina Dev. Built with React, Hono, Neon, and Cloudflare Workers.',
  footerLinks: [
    { label: 'Projects', url: '/projects' },
    { label: 'About', url: '/about' },
    { label: 'Services', url: '/services' },
    { label: 'Contact', url: '/contact' },
  ],
  contactEmailPublic: '',
  locationText: '',
  availabilityStatus: 'Open to select software engineering inquiries',
  defaultTheme: 'system',
  sectionVisibility: {
    skills: true,
    services: true,
    caseStudies: true,
    experience: true,
    education: true,
    certifications: true,
    testimonials: true,
    pricing: true,
    faqs: true,
  },
};

export const STARTER_HOMEPAGE_CONTENT = {
  id: 'default',
  heroEyebrow: 'Software Engineering & Product Delivery',
  heroHeadline: 'Building reliable web platforms, mobile apps, and practical business workflows.',
  heroSubheadline:
    'Brilina Dev designs and ships maintainable software across frontend interfaces, e-commerce integrations, and automated operational tools.',
  primaryCtaLabel: 'Explore Projects',
  primaryCtaUrl: '/projects',
  secondaryCtaLabel: 'Start a Conversation',
  secondaryCtaUrl: '/contact',
  aboutPreviewHeading: 'Focused on clarity, maintainability, and real-world utility',
  aboutPreviewBody:
    'Every build starts with understanding the operational problem—whether that is launching an e-commerce storefront, shipping a cross-platform mobile experience, or streamlining client workflows.',
  featuredSectionTitle: 'Selected Work',
  featuredSectionSubtitle:
    'Reference projects managed directly through the portfolio CMS.',
  skillsSectionTitle: 'Technical Stack',
  skillsSectionSubtitle:
    'Technologies applied in completed work alongside areas of active exploration.',
  contactCtaHeading: 'Have a project or workflow challenge in mind?',
  contactCtaBody:
    'Share your scope, timeline, or technical requirements through the inquiry form.',
  contactCtaLabel: 'Contact Brilina',
};

export const STARTER_ABOUT_CONTENT = {
  id: 'default',
  headline: 'Engineering thoughtful software for web, mobile, and everyday operations.',
  introduction:
    'Brilina Dev builds full-stack web applications, mobile software, and practical automation workflows tailored to real business needs.',
  biography:
    'This biography is ready for the portfolio owner to expand from the Admin CMS without modifying source code.',
  journey:
    'Work spans web storefronts with integrated payment gateways, cross-platform mobile applications with Flutter and Dart, and lightweight client workflow systems.',
  philosophy:
    'Prefer straightforward architectures, reliable data modeling, and accessible user interfaces over unnecessary complexity.',
  workingApproach:
    'Define clear requirements, validate assumptions early, ship clean code, and verify real-world usability across devices.',
  goalsAndInterests:
    'Full-stack TypeScript architectures, edge-hosted APIs, relational data modeling, and developer tooling.',
};

export interface StarterProjectSeed {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  category: string;
  projectStatus: 'completed' | 'in_progress' | 'archived' | 'concept';
  liveUrl: string;
  sourceUrl: string;
  demoVideoUrl: string;
  projectDate: string;
  featured: boolean;
  displayOrder: number;
  publicationStatus: 'published';
  technologies: { name: string; category: string }[];
}

// Strictly limited to the 3 real reference projects specified in Section 15 (no invented URLs, metrics, or screenshots)
export const STARTER_PROJECTS: StarterProjectSeed[] = [
  {
    id: '00000000-0000-4000-8000-000000000101',
    title: 'Beulah Foods',
    slug: 'beulah-foods',
    shortDescription:
      'E-commerce website engineered with web standards, Supabase backend services, Paystack checkout integration, and Cloudflare delivery.',
    fullDescription:
      'Reference project record for Beulah Foods e-commerce website. Detailed narrative, live URLs, and verified media screenshots can be attached by the owner from the Admin CMS.',
    category: 'E-Commerce',
    projectStatus: 'completed',
    liveUrl: '',
    sourceUrl: '',
    demoVideoUrl: '',
    projectDate: '',
    featured: true,
    displayOrder: 1,
    publicationStatus: 'published',
    technologies: [
      { name: 'HTML', category: 'Frontend' },
      { name: 'CSS', category: 'Frontend' },
      { name: 'JavaScript', category: 'Frontend' },
      { name: 'Supabase', category: 'Backend & Data' },
      { name: 'Paystack', category: 'Payments' },
      { name: 'Cloudflare', category: 'Infrastructure' },
    ],
  },
  {
    id: '00000000-0000-4000-8000-000000000102',
    title: 'Your Portion',
    slug: 'your-portion',
    shortDescription:
      'Cross-platform mobile application built with Flutter and Dart.',
    fullDescription:
      'Reference project record for Your Portion mobile application. Screenshots, store links, and case study notes can be expanded by the owner in the Admin CMS.',
    category: 'Mobile Application',
    projectStatus: 'completed',
    liveUrl: '',
    sourceUrl: '',
    demoVideoUrl: '',
    projectDate: '',
    featured: true,
    displayOrder: 2,
    publicationStatus: 'published',
    technologies: [
      { name: 'Flutter', category: 'Mobile' },
      { name: 'Dart', category: 'Languages' },
    ],
  },
  {
    id: '00000000-0000-4000-8000-000000000103',
    title: 'NELPRITAD CLIENTS',
    slug: 'nelpritad-clients',
    shortDescription:
      'Client workflow and operational application built with Google Sheets, Google Apps Script automation, and Netlify hosting.',
    fullDescription:
      'Reference project record for NELPRITAD CLIENTS workflow application. Additional workflow documentation and media can be managed through the Admin CMS.',
    category: 'Workflow & Automation',
    projectStatus: 'completed',
    liveUrl: '',
    sourceUrl: '',
    demoVideoUrl: '',
    projectDate: '',
    featured: true,
    displayOrder: 3,
    publicationStatus: 'published',
    technologies: [
      { name: 'Google Sheets', category: 'Data & Automation' },
      { name: 'Google Apps Script', category: 'Automation' },
      { name: 'Netlify', category: 'Infrastructure' },
    ],
  },
];

export const STARTER_SKILL_CATEGORIES = [
  {
    id: '00000000-0000-4000-8000-000000000201',
    name: 'Frontend & Mobile',
    slug: 'frontend-mobile',
    description: 'User interface technologies used across web and mobile builds.',
    displayOrder: 1,
    isVisible: true,
  },
  {
    id: '00000000-0000-4000-8000-000000000202',
    name: 'Backend, Data & Automation',
    slug: 'backend-data-automation',
    description: 'Application backends, databases, payment integrations, and scripts.',
    displayOrder: 2,
    isVisible: true,
  },
  {
    id: '00000000-0000-4000-8000-000000000203',
    name: 'Infrastructure & Deployment',
    slug: 'infrastructure-deployment',
    description: 'Hosting, edge routing, and cloud deployment platforms.',
    displayOrder: 3,
    isVisible: true,
  },
];

export const STARTER_SKILLS = [
  {
    id: '00000000-0000-4000-8000-000000000301',
    categoryId: '00000000-0000-4000-8000-000000000201',
    name: 'HTML / CSS / JavaScript',
    description: 'Core web platform fundamentals applied in Beulah Foods.',
    icon: 'code',
    proficiencyLabel: 'Used in completed projects',
    learningStatus: 'production' as const,
    displayOrder: 1,
    isVisible: true,
    publicationStatus: 'published' as const,
  },
  {
    id: '00000000-0000-4000-8000-000000000302',
    categoryId: '00000000-0000-4000-8000-000000000201',
    name: 'Flutter & Dart',
    description: 'Cross-platform mobile development used in Your Portion.',
    icon: 'smartphone',
    proficiencyLabel: 'Used in completed projects',
    learningStatus: 'production' as const,
    displayOrder: 2,
    isVisible: true,
    publicationStatus: 'published' as const,
  },
  {
    id: '00000000-0000-4000-8000-000000000303',
    categoryId: '00000000-0000-4000-8000-000000000202',
    name: 'Supabase & Paystack',
    description: 'Database, auth, and payment gateway integration for web commerce.',
    icon: 'database',
    proficiencyLabel: 'Used in completed projects',
    learningStatus: 'production' as const,
    displayOrder: 3,
    isVisible: true,
    publicationStatus: 'published' as const,
  },
  {
    id: '00000000-0000-4000-8000-000000000304',
    categoryId: '00000000-0000-4000-8000-000000000202',
    name: 'Google Apps Script & Sheets',
    description: 'Workflow automation built for NELPRITAD CLIENTS.',
    icon: 'workflow',
    proficiencyLabel: 'Used in completed projects',
    learningStatus: 'production' as const,
    displayOrder: 4,
    isVisible: true,
    publicationStatus: 'published' as const,
  },
  {
    id: '00000000-0000-4000-8000-000000000305',
    categoryId: '00000000-0000-4000-8000-000000000203',
    name: 'Cloudflare & Netlify',
    description: 'Edge delivery, DNS, and static/serverless hosting.',
    icon: 'cloud',
    proficiencyLabel: 'Used in completed projects',
    learningStatus: 'production' as const,
    displayOrder: 5,
    isVisible: true,
    publicationStatus: 'published' as const,
  },
  {
    id: '00000000-0000-4000-8000-000000000306',
    categoryId: '00000000-0000-4000-8000-000000000201',
    name: 'React, TypeScript & Hono on Cloudflare Workers',
    description: 'Full-stack typed architecture powering this portfolio and CMS.',
    icon: 'layers',
    proficiencyLabel: 'Active exploration',
    learningStatus: 'learning' as const,
    displayOrder: 6,
    isVisible: true,
    publicationStatus: 'published' as const,
  },
];

export const STARTER_SERVICES = [
  {
    id: '00000000-0000-4000-8000-000000000401',
    title: 'Website & E-Commerce Development',
    slug: 'website-ecommerce-development',
    description:
      'Responsive websites and online storefronts with clean markup, payment gateway integrations, and fast edge delivery.',
    icon: 'globe',
    startingPrice: '',
    currency: 'USD',
    displayOrder: 1,
    isVisible: true,
    publicationStatus: 'published' as const,
    deliverables: [
      'Responsive desktop and mobile layout',
      'Payment and backend integration',
      'Production deployment and DNS setup',
    ],
  },
  {
    id: '00000000-0000-4000-8000-000000000402',
    title: 'Full-Stack Web Applications',
    slug: 'full-stack-web-applications',
    description:
      'Database-backed applications, custom dashboards, and content management systems built with TypeScript and PostgreSQL.',
    icon: 'layers',
    startingPrice: '',
    currency: 'USD',
    displayOrder: 2,
    isVisible: true,
    publicationStatus: 'published' as const,
    deliverables: [
      'Structured relational database schema',
      'Authenticated API endpoints',
      'Maintainable React + TypeScript interface',
    ],
  },
  {
    id: '00000000-0000-4000-8000-000000000403',
    title: 'Workflow Automation & Maintenance',
    slug: 'workflow-automation-maintenance',
    description:
      'Custom operational tools, Google Workspace scripts, and ongoing technical maintenance for existing sites.',
    icon: 'wrench',
    startingPrice: '',
    currency: 'USD',
    displayOrder: 3,
    isVisible: true,
    publicationStatus: 'published' as const,
    deliverables: [
      'Process and data-entry automation',
      'Bug fixes and performance updates',
      'Security and dependency upkeep',
    ],
  },
];

export const STARTER_SEO_METADATA = [
  {
    id: '00000000-0000-4000-8000-000000000501',
    pageKey: 'home',
    title: 'Brilina Dev Portfolio — Software Developer & Full-Stack Builder',
    description:
      'Portfolio of Brilina Dev showcasing web platforms, mobile apps, and workflow automation.',
    ogTitle: 'Brilina Dev Portfolio',
    ogDescription:
      'Web platforms, mobile applications, and workflow engineering by Brilina Dev.',
    ogImageUrl: '',
    canonicalUrl: '',
    robotsIndex: true,
  },
  {
    id: '00000000-0000-4000-8000-000000000502',
    pageKey: 'projects',
    title: 'Projects — Brilina Dev Portfolio',
    description: 'Explore completed and in-progress software projects by Brilina Dev.',
    ogTitle: 'Projects — Brilina Dev Portfolio',
    ogDescription: 'Selected web, mobile, and automation projects.',
    ogImageUrl: '',
    canonicalUrl: '',
    robotsIndex: true,
  },
  {
    id: '00000000-0000-4000-8000-000000000503',
    pageKey: 'about',
    title: 'About — Brilina Dev Portfolio',
    description: 'Background, skills, and engineering philosophy of Brilina Dev.',
    ogTitle: 'About — Brilina Dev Portfolio',
    ogDescription: 'Skills, background, and technical competencies.',
    ogImageUrl: '',
    canonicalUrl: '',
    robotsIndex: true,
  },
  {
    id: '00000000-0000-4000-8000-000000000504',
    pageKey: 'services',
    title: 'Services — Brilina Dev Portfolio',
    description: 'Web development, application engineering, and automation services.',
    ogTitle: 'Services — Brilina Dev Portfolio',
    ogDescription: 'Professional software development services.',
    ogImageUrl: '',
    canonicalUrl: '',
    robotsIndex: true,
  },
  {
    id: '00000000-0000-4000-8000-000000000505',
    pageKey: 'contact',
    title: 'Contact — Brilina Dev Portfolio',
    description: 'Send a project inquiry or message to Brilina Dev.',
    ogTitle: 'Contact — Brilina Dev Portfolio',
    ogDescription: 'Get in touch with Brilina Dev.',
    ogImageUrl: '',
    canonicalUrl: '',
    robotsIndex: true,
  },
];

export const STARTER_SOCIAL_LINKS = [
  {
    id: '00000000-0000-4000-8000-000000000601',
    platform: 'GitHub',
    label: 'GitHub',
    url: 'https://github.com/blinkzdlfx-cell',
    icon: 'github',
    displayOrder: 1,
    isVisible: true,
  },
];
