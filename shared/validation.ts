import { z } from 'zod';

export type PublicationStatus = 'draft' | 'published' | 'unpublished';
export type ProjectStatus = 'completed' | 'in_progress' | 'archived' | 'concept';
export type MediaVisibility = 'public' | 'private';
export type SkillLearningStatus = 'production' | 'learning';
export type MessageStatus = 'unread' | 'read' | 'archived';

export function normalizeSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function isSafeHttpOrRelativeUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export const optionalSafeUrlSchema = z
  .string()
  .trim()
  .max(1000)
  .refine(isSafeHttpOrRelativeUrl, 'URL must use http://, https://, or a relative / path')
  .default('');

export const requiredSafeUrlSchema = z
  .string()
  .trim()
  .min(1, 'URL is required')
  .max(1000)
  .refine(isSafeHttpOrRelativeUrl, 'URL must use http://, https://, or a relative / path');

export const publicationStatusSchema = z.enum(['draft', 'published', 'unpublished']);
export const projectStatusSchema = z.enum(['completed', 'in_progress', 'archived', 'concept']);

export const contactSubmissionSchema = z.object({
  senderName: z.string().trim().min(2, 'Please enter your name').max(100),
  senderEmail: z.string().trim().email('Please enter a valid email address').max(180),
  subject: z.string().trim().min(3, 'Please enter a subject').max(160),
  message: z
    .string()
    .trim()
    .min(10, 'Message must be at least 10 characters')
    .max(5000),
  // Honeypot anti-spam field — must remain empty from real browsers
  website: z.string().max(200).optional().default(''),
});

export const projectInputSchema = z.object({
  title: z.string().trim().min(2, 'Title is required').max(160),
  slug: z.string().trim().min(2, 'Slug is required').max(180),
  shortDescription: z.string().trim().min(5, 'Short description is required').max(500),
  fullDescription: z.string().trim().max(15000).default(''),
  category: z.string().trim().min(2, 'Category is required').max(80),
  projectStatus: projectStatusSchema.default('completed'),
  coverImageId: z.string().uuid().nullable().optional(),
  liveUrl: optionalSafeUrlSchema,
  sourceUrl: optionalSafeUrlSchema,
  demoVideoUrl: optionalSafeUrlSchema,
  projectDate: z.string().trim().max(60).default(''),
  featured: z.boolean().default(false),
  displayOrder: z.number().int().min(0).max(9999).default(0),
  publicationStatus: publicationStatusSchema.default('draft'),
  seoTitle: z.string().trim().max(160).default(''),
  seoDescription: z.string().trim().max(320).default(''),
  technologies: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(60),
        category: z.string().trim().max(60).default('Core'),
      })
    )
    .max(40)
    .default([]),
  images: z
    .array(
      z.object({
        mediaAssetId: z.string().uuid(),
        altText: z.string().trim().max(240).default(''),
        caption: z.string().trim().max(300).default(''),
        isCover: z.boolean().default(false),
        displayOrder: z.number().int().min(0).default(0),
      })
    )
    .max(30)
    .optional(),
});

export const caseStudyInputSchema = z.object({
  projectId: z.string().uuid(),
  title: z.string().trim().min(2).max(180),
  slug: z.string().trim().min(2).max(180),
  overview: z.string().trim().min(10).max(5000),
  problemStatement: z.string().trim().max(8000).default(''),
  objectives: z.string().trim().max(8000).default(''),
  challenges: z.string().trim().max(8000).default(''),
  researchAndPlanning: z.string().trim().max(8000).default(''),
  approach: z.string().trim().max(8000).default(''),
  implementation: z.string().trim().max(12000).default(''),
  technologiesUsed: z.array(z.string().trim().min(1).max(80)).max(40).default([]),
  keyFeatures: z.array(z.string().trim().min(1).max(200)).max(40).default([]),
  results: z.string().trim().max(8000).default(''),
  lessonsLearned: z.string().trim().max(8000).default(''),
  projectLinks: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(80),
        url: requiredSafeUrlSchema,
      })
    )
    .max(10)
    .default([]),
  publicationStatus: publicationStatusSchema.default('draft'),
});

export const skillCategoryInputSchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().min(2).max(90),
  description: z.string().trim().max(300).default(''),
  displayOrder: z.number().int().min(0).max(9999).default(0),
  isVisible: z.boolean().default(true),
});

export const skillInputSchema = z.object({
  categoryId: z.string().uuid().nullable().optional(),
  name: z.string().trim().min(1).max(80),
  description: z.string().trim().max(400).default(''),
  icon: z.string().trim().max(60).default(''),
  proficiencyLabel: z.string().trim().max(60).default(''),
  learningStatus: z.enum(['production', 'learning']).default('production'),
  displayOrder: z.number().int().min(0).max(9999).default(0),
  isVisible: z.boolean().default(true),
  publicationStatus: publicationStatusSchema.default('published'),
});

export const serviceInputSchema = z.object({
  title: z.string().trim().min(2).max(120),
  slug: z.string().trim().min(2).max(140),
  description: z.string().trim().min(5).max(3000),
  icon: z.string().trim().max(60).default(''),
  startingPrice: z.string().trim().max(60).default(''),
  currency: z.string().trim().max(12).default('USD'),
  displayOrder: z.number().int().min(0).max(9999).default(0),
  isVisible: z.boolean().default(true),
  publicationStatus: publicationStatusSchema.default('published'),
  deliverables: z.array(z.string().trim().min(1).max(200)).max(25).default([]),
});

export const experienceInputSchema = z.object({
  role: z.string().trim().min(2).max(120),
  organization: z.string().trim().min(2).max(120),
  description: z.string().trim().max(3000).default(''),
  startDate: z.string().trim().min(2).max(40),
  endDate: z.string().trim().max(40).default(''),
  isCurrent: z.boolean().default(false),
  location: z.string().trim().max(120).default(''),
  workArrangement: z.string().trim().max(60).default(''),
  displayOrder: z.number().int().min(0).max(9999).default(0),
  isVisible: z.boolean().default(true),
  publicationStatus: publicationStatusSchema.default('draft'),
});

export const educationInputSchema = z.object({
  institution: z.string().trim().min(2).max(160),
  qualification: z.string().trim().min(2).max(160),
  fieldOfStudy: z.string().trim().max(160).default(''),
  description: z.string().trim().max(2000).default(''),
  startDate: z.string().trim().max(40).default(''),
  endDate: z.string().trim().max(40).default(''),
  credentialUrl: optionalSafeUrlSchema,
  certificateMediaId: z.string().uuid().nullable().optional(),
  displayOrder: z.number().int().min(0).max(9999).default(0),
  isVisible: z.boolean().default(true),
  publicationStatus: publicationStatusSchema.default('draft'),
});

export const certificationInputSchema = z.object({
  name: z.string().trim().min(2).max(160),
  issuer: z.string().trim().min(2).max(160),
  issueDate: z.string().trim().max(40).default(''),
  expiryDate: z.string().trim().max(40).default(''),
  credentialId: z.string().trim().max(120).default(''),
  credentialUrl: optionalSafeUrlSchema,
  certificateMediaId: z.string().uuid().nullable().optional(),
  description: z.string().trim().max(2000).default(''),
  displayOrder: z.number().int().min(0).max(9999).default(0),
  isVisible: z.boolean().default(true),
  publicationStatus: publicationStatusSchema.default('draft'),
});

export const testimonialInputSchema = z.object({
  personName: z.string().trim().min(2).max(120),
  role: z.string().trim().max(120).default(''),
  organization: z.string().trim().max(120).default(''),
  testimonialText: z.string().trim().min(10).max(2000),
  avatarMediaId: z.string().uuid().nullable().optional(),
  websiteUrl: optionalSafeUrlSchema,
  displayOrder: z.number().int().min(0).max(9999).default(0),
  publicationStatus: publicationStatusSchema.default('draft'),
});

export const pricingPackageInputSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().min(5).max(1000),
  price: z.string().trim().min(1).max(60),
  currency: z.string().trim().min(1).max(12).default('USD'),
  billingType: z.string().trim().min(1).max(60).default('project'),
  ctaLabel: z.string().trim().min(1).max(60).default('Inquire'),
  ctaUrl: requiredSafeUrlSchema.default('/contact'),
  isFeatured: z.boolean().default(false),
  isVisible: z.boolean().default(true),
  displayOrder: z.number().int().min(0).max(9999).default(0),
  publicationStatus: publicationStatusSchema.default('draft'),
  features: z.array(z.string().trim().min(1).max(200)).max(25).default([]),
});

export const faqInputSchema = z.object({
  question: z.string().trim().min(5).max(300),
  answer: z.string().trim().min(5).max(3000),
  category: z.string().trim().min(2).max(80).default('General'),
  displayOrder: z.number().int().min(0).max(9999).default(0),
  publicationStatus: publicationStatusSchema.default('draft'),
});

export const mediaAssetInputSchema = z.object({
  storagePath: z.string().trim().min(3).max(500),
  downloadUrl: requiredSafeUrlSchema,
  thumbnailUrl: optionalSafeUrlSchema.nullable(),
  fileName: z.string().trim().min(1).max(255),
  originalFileName: z.string().trim().min(1).max(255),
  mimeType: z.string().trim().min(3).max(120),
  fileSize: z.number().int().min(1).max(50 * 1024 * 1024),
  width: z.number().int().positive().nullable().optional(),
  height: z.number().int().positive().nullable().optional(),
  altText: z.string().trim().max(300).default(''),
  caption: z.string().trim().max(500).default(''),
  visibility: z.enum(['public', 'private']).default('public'),
});

export const mediaAssetUpdateSchema = z.object({
  altText: z.string().trim().max(300),
  caption: z.string().trim().max(500),
  visibility: z.enum(['public', 'private']),
});

export const socialLinkInputSchema = z.object({
  platform: z.string().trim().min(2).max(60),
  label: z.string().trim().min(2).max(80),
  url: requiredSafeUrlSchema,
  icon: z.string().trim().max(60).default('link'),
  displayOrder: z.number().int().min(0).max(9999).default(0),
  isVisible: z.boolean().default(true),
});

export const homepageContentInputSchema = z.object({
  heroEyebrow: z.string().trim().max(120),
  heroHeadline: z.string().trim().min(4).max(240),
  heroSubheadline: z.string().trim().min(10).max(600),
  primaryCtaLabel: z.string().trim().min(2).max(60),
  primaryCtaUrl: requiredSafeUrlSchema,
  secondaryCtaLabel: z.string().trim().max(60),
  secondaryCtaUrl: optionalSafeUrlSchema,
  aboutPreviewHeading: z.string().trim().min(2).max(160),
  aboutPreviewBody: z.string().trim().min(10).max(1500),
  featuredSectionTitle: z.string().trim().min(2).max(160),
  featuredSectionSubtitle: z.string().trim().max(400),
  skillsSectionTitle: z.string().trim().min(2).max(160),
  skillsSectionSubtitle: z.string().trim().max(400),
  contactCtaHeading: z.string().trim().min(2).max(180),
  contactCtaBody: z.string().trim().max(500),
  contactCtaLabel: z.string().trim().min(2).max(60),
});

export const aboutContentInputSchema = z.object({
  headline: z.string().trim().min(2).max(200),
  introduction: z.string().trim().max(2000),
  biography: z.string().trim().max(8000),
  journey: z.string().trim().max(8000),
  philosophy: z.string().trim().max(5000),
  workingApproach: z.string().trim().max(5000),
  goalsAndInterests: z.string().trim().max(5000),
});

export const siteSettingsInputSchema = z.object({
  siteTitle: z.string().trim().min(2).max(120),
  siteDescription: z.string().trim().min(5).max(320),
  brandName: z.string().trim().min(1).max(60),
  brandMarkUrl: optionalSafeUrlSchema,
  profileImageId: z.string().uuid().nullable().optional(),
  navLabels: z.object({
    home: z.string().trim().min(1).max(30),
    projects: z.string().trim().min(1).max(30),
    about: z.string().trim().min(1).max(30),
    services: z.string().trim().min(1).max(30),
    contact: z.string().trim().min(1).max(30),
  }),
  footerText: z.string().trim().max(300),
  footerLinks: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(40),
        url: requiredSafeUrlSchema,
      })
    )
    .max(10),
  contactEmailPublic: z.string().trim().max(180).default(''),
  locationText: z.string().trim().max(120).default(''),
  availabilityStatus: z.string().trim().max(120).default(''),
  defaultTheme: z.enum(['system', 'light', 'dark']).default('system'),
  sectionVisibility: z.object({
    skills: z.boolean(),
    services: z.boolean(),
    caseStudies: z.boolean(),
    experience: z.boolean(),
    education: z.boolean(),
    certifications: z.boolean(),
    testimonials: z.boolean(),
    pricing: z.boolean(),
    faqs: z.boolean(),
  }),
});

export const seoMetadataInputSchema = z.object({
  pageKey: z.string().trim().min(2).max(60),
  title: z.string().trim().min(2).max(160),
  description: z.string().trim().min(5).max(320),
  ogTitle: z.string().trim().max(160).default(''),
  ogDescription: z.string().trim().max(320).default(''),
  ogImageUrl: optionalSafeUrlSchema,
  canonicalUrl: optionalSafeUrlSchema,
  robotsIndex: z.boolean().default(true),
});
