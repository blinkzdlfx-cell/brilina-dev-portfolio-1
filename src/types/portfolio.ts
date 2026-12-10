import type {
  FooterLinkItem,
  NavLabelsConfig,
  ProjectLinkItem,
  SectionVisibilityConfig,
} from '../../db/schema/index';
import type {
  MessageStatus,
  ProjectStatus,
  PublicationStatus,
  SkillLearningStatus,
} from '../../shared/validation';

export interface HealthStatus {
  ok: boolean;
  neonConnected: boolean;
  firebaseServerConfigured: boolean;
  environment: string;
}

export interface MediaAssetItem {
  id: string;
  storagePath: string;
  downloadUrl: string;
  thumbnailUrl: string | null;
  fileName: string;
  originalFileName: string;
  mimeType: string;
  fileSize: number;
  width: number | null;
  height: number | null;
  altText: string;
  caption: string;
  visibility: 'public' | 'private';
  createdAt: string;
  updatedAt: string;
}

export interface SiteSettingsDTO {
  id: string;
  siteTitle: string;
  siteDescription: string;
  brandName: string;
  brandMarkUrl: string;
  profileImageId: string | null;
  profileImage?: MediaAssetItem | null;
  navLabels: NavLabelsConfig;
  footerText: string;
  footerLinks: FooterLinkItem[];
  contactEmailPublic: string;
  locationText: string;
  availabilityStatus: string;
  defaultTheme: 'system' | 'light' | 'dark';
  sectionVisibility: SectionVisibilityConfig;
}

export interface HomepageContentDTO {
  id: string;
  heroEyebrow: string;
  heroHeadline: string;
  heroSubheadline: string;
  primaryCtaLabel: string;
  primaryCtaUrl: string;
  secondaryCtaLabel: string;
  secondaryCtaUrl: string;
  aboutPreviewHeading: string;
  aboutPreviewBody: string;
  featuredSectionTitle: string;
  featuredSectionSubtitle: string;
  skillsSectionTitle: string;
  skillsSectionSubtitle: string;
  contactCtaHeading: string;
  contactCtaBody: string;
  contactCtaLabel: string;
}

export interface AboutContentDTO {
  id: string;
  headline: string;
  introduction: string;
  biography: string;
  journey: string;
  philosophy: string;
  workingApproach: string;
  goalsAndInterests: string;
}

export interface SocialLinkItem {
  id: string;
  platform: string;
  label: string;
  url: string;
  icon: string;
  displayOrder: number;
  isVisible: boolean;
}

export interface SeoMetadataItem {
  id?: string;
  pageKey: string;
  title: string;
  description: string;
  ogTitle: string;
  ogDescription: string;
  ogImageUrl: string;
  canonicalUrl: string;
  robotsIndex: boolean;
}

export interface PublicSiteBundle {
  settings: SiteSettingsDTO;
  homepage: HomepageContentDTO;
  about: AboutContentDTO;
  socialLinks: SocialLinkItem[];
  seo: SeoMetadataItem[];
  dataSource: 'neon' | 'starter_preview';
}

export interface ProjectImageDTO {
  id: string;
  mediaAssetId: string;
  url: string;
  thumbnailUrl?: string | null;
  altText: string;
  caption: string;
  isCover: boolean;
  width?: number | null;
  height?: number | null;
}

export interface ProjectItem {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  category: string;
  projectStatus: ProjectStatus;
  coverImageId?: string | null;
  coverImage?: {
    id: string;
    url: string;
    thumbnailUrl?: string | null;
    altText: string;
    width?: number | null;
    height?: number | null;
  } | null;
  coverAsset?: MediaAssetItem | null;
  liveUrl: string;
  sourceUrl: string;
  demoVideoUrl: string;
  projectDate: string;
  featured: boolean;
  displayOrder: number;
  publicationStatus: PublicationStatus;
  seoTitle?: string;
  seoDescription?: string;
  technologies: { name: string; category: string }[];
  images: ProjectImageDTO[];
  hasCaseStudy?: boolean;
}

export interface CaseStudyItem {
  id: string;
  projectId: string;
  title: string;
  slug: string;
  overview: string;
  problemStatement: string;
  objectives: string;
  challenges: string;
  researchAndPlanning: string;
  approach: string;
  implementation: string;
  technologiesUsed: string[];
  keyFeatures: string[];
  results: string;
  lessonsLearned: string;
  projectLinks: ProjectLinkItem[];
  publicationStatus: PublicationStatus;
}

export interface SkillCategoryItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  displayOrder: number;
  isVisible: boolean;
}

export interface SkillItem {
  id: string;
  categoryId: string | null;
  name: string;
  description: string;
  icon: string;
  proficiencyLabel: string;
  learningStatus: SkillLearningStatus;
  displayOrder: number;
  isVisible: boolean;
  publicationStatus: PublicationStatus;
}

export interface ServiceItem {
  id: string;
  title: string;
  slug: string;
  description: string;
  icon: string;
  startingPrice: string;
  currency: string;
  displayOrder: number;
  isVisible: boolean;
  publicationStatus: PublicationStatus;
  deliverables: string[];
}

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  description: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  location: string;
  workArrangement: string;
  displayOrder: number;
  isVisible: boolean;
  publicationStatus: PublicationStatus;
}

export interface EducationItem {
  id: string;
  institution: string;
  qualification: string;
  fieldOfStudy: string;
  description: string;
  startDate: string;
  endDate: string;
  credentialUrl: string;
  certificateMediaId: string | null;
  certificateMedia?: MediaAssetItem | null;
  displayOrder: number;
  isVisible: boolean;
  publicationStatus: PublicationStatus;
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  issueDate: string;
  expiryDate: string;
  credentialId: string;
  credentialUrl: string;
  certificateMediaId: string | null;
  certificateMedia?: MediaAssetItem | null;
  description: string;
  displayOrder: number;
  isVisible: boolean;
  publicationStatus: PublicationStatus;
}

export interface TestimonialItem {
  id: string;
  personName: string;
  role: string;
  organization: string;
  testimonialText: string;
  avatarMediaId: string | null;
  avatarMedia?: MediaAssetItem | null;
  websiteUrl: string;
  displayOrder: number;
  publicationStatus: PublicationStatus;
}

export interface PricingPackageItem {
  id: string;
  name: string;
  description: string;
  price: string;
  currency: string;
  billingType: string;
  ctaLabel: string;
  ctaUrl: string;
  isFeatured: boolean;
  isVisible: boolean;
  displayOrder: number;
  publicationStatus: PublicationStatus;
  features: string[];
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  displayOrder: number;
  publicationStatus: PublicationStatus;
}

export interface ContactMessageItem {
  id: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  message: string;
  status: MessageStatus;
  createdAt: string;
}

export interface AdminDashboardResponse {
  counts: {
    publishedProjects: number;
    draftProjects: number;
    publishedCaseStudies: number;
    skills: number;
    services: number;
    unreadMessages: number;
  };
  recentActivity: Array<{
    id: string;
    actorEmail: string;
    action: string;
    entityType: string;
    entityId: string;
    summary: string;
    createdAt: string;
  }>;
}
