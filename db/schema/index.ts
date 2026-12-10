import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';

export const publicationStatusEnum = pgEnum('publication_status', [
  'draft',
  'published',
  'unpublished',
]);

export const projectStatusEnum = pgEnum('project_status', [
  'completed',
  'in_progress',
  'archived',
  'concept',
]);

export const mediaVisibilityEnum = pgEnum('media_visibility', ['public', 'private']);

export const skillLearningStatusEnum = pgEnum('skill_learning_status', [
  'production',
  'learning',
]);

export const messageStatusEnum = pgEnum('message_status', ['unread', 'read', 'archived']);

export interface NavLabelsConfig {
  home: string;
  projects: string;
  about: string;
  services: string;
  contact: string;
}

export interface SectionVisibilityConfig {
  skills: boolean;
  services: boolean;
  caseStudies: boolean;
  experience: boolean;
  education: boolean;
  certifications: boolean;
  testimonials: boolean;
  pricing: boolean;
  faqs: boolean;
}

export interface FooterLinkItem {
  label: string;
  url: string;
}

export interface ProjectLinkItem {
  label: string;
  url: string;
}

export const mediaAssets = pgTable(
  'media_assets',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    storagePath: text('storage_path').notNull(),
    downloadUrl: text('download_url').notNull(),
    thumbnailUrl: text('thumbnail_url'),
    fileName: text('file_name').notNull(),
    originalFileName: text('original_file_name').notNull(),
    mimeType: text('mime_type').notNull(),
    fileSize: integer('file_size').notNull(),
    width: integer('width'),
    height: integer('height'),
    altText: text('alt_text').notNull().default(''),
    caption: text('caption').notNull().default(''),
    visibility: mediaVisibilityEnum('visibility').notNull().default('public'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex('media_assets_storage_path_idx').on(table.storagePath)]
);

export const siteSettings = pgTable('site_settings', {
  id: text('id').primaryKey().default('default'),
  siteTitle: text('site_title').notNull(),
  siteDescription: text('site_description').notNull(),
  brandName: text('brand_name').notNull(),
  brandMarkUrl: text('brand_mark_url').default(''),
  profileImageId: uuid('profile_image_id').references(() => mediaAssets.id, {
    onDelete: 'set null',
  }),
  navLabels: jsonb('nav_labels').$type<NavLabelsConfig>().notNull(),
  footerText: text('footer_text').notNull(),
  footerLinks: jsonb('footer_links').$type<FooterLinkItem[]>().notNull(),
  contactEmailPublic: text('contact_email_public').notNull().default(''),
  locationText: text('location_text').notNull().default(''),
  availabilityStatus: text('availability_status').notNull().default(''),
  defaultTheme: text('default_theme').notNull().default('system'),
  sectionVisibility: jsonb('section_visibility')
    .$type<SectionVisibilityConfig>()
    .notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const homepageContent = pgTable('homepage_content', {
  id: text('id').primaryKey().default('default'),
  heroEyebrow: text('hero_eyebrow').notNull(),
  heroHeadline: text('hero_headline').notNull(),
  heroSubheadline: text('hero_subheadline').notNull(),
  primaryCtaLabel: text('primary_cta_label').notNull(),
  primaryCtaUrl: text('primary_cta_url').notNull(),
  secondaryCtaLabel: text('secondary_cta_label').notNull(),
  secondaryCtaUrl: text('secondary_cta_url').notNull(),
  aboutPreviewHeading: text('about_preview_heading').notNull(),
  aboutPreviewBody: text('about_preview_body').notNull(),
  featuredSectionTitle: text('featured_section_title').notNull(),
  featuredSectionSubtitle: text('featured_section_subtitle').notNull(),
  skillsSectionTitle: text('skills_section_title').notNull(),
  skillsSectionSubtitle: text('skills_section_subtitle').notNull(),
  contactCtaHeading: text('contact_cta_heading').notNull(),
  contactCtaBody: text('contact_cta_body').notNull(),
  contactCtaLabel: text('contact_cta_label').notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const aboutContent = pgTable('about_content', {
  id: text('id').primaryKey().default('default'),
  headline: text('headline').notNull(),
  introduction: text('introduction').notNull(),
  biography: text('biography').notNull(),
  journey: text('journey').notNull(),
  philosophy: text('philosophy').notNull(),
  workingApproach: text('working_approach').notNull(),
  goalsAndInterests: text('goals_and_interests').notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const projects = pgTable(
  'projects',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    title: text('title').notNull(),
    slug: text('slug').notNull(),
    shortDescription: text('short_description').notNull(),
    fullDescription: text('full_description').notNull().default(''),
    category: text('category').notNull(),
    projectStatus: projectStatusEnum('project_status').notNull().default('completed'),
    coverImageId: uuid('cover_image_id').references(() => mediaAssets.id, {
      onDelete: 'set null',
    }),
    liveUrl: text('live_url').default(''),
    sourceUrl: text('source_url').default(''),
    demoVideoUrl: text('demo_video_url').default(''),
    projectDate: text('project_date').default(''),
    featured: boolean('featured').notNull().default(false),
    displayOrder: integer('display_order').notNull().default(0),
    publicationStatus: publicationStatusEnum('publication_status')
      .notNull()
      .default('draft'),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    seoTitle: text('seo_title').default(''),
    seoDescription: text('seo_description').default(''),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('projects_slug_idx').on(table.slug),
    index('projects_pub_order_idx').on(table.publicationStatus, table.displayOrder),
  ]
);

export const projectImages = pgTable(
  'project_images',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    projectId: uuid('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    mediaAssetId: uuid('media_asset_id')
      .notNull()
      .references(() => mediaAssets.id, { onDelete: 'cascade' }),
    altText: text('alt_text').notNull().default(''),
    caption: text('caption').notNull().default(''),
    isCover: boolean('is_cover').notNull().default(false),
    displayOrder: integer('display_order').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('project_images_project_idx').on(table.projectId, table.displayOrder)]
);

export const projectTechnologies = pgTable(
  'project_technologies',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    projectId: uuid('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    category: text('category').notNull().default('Core'),
    displayOrder: integer('display_order').notNull().default(0),
  },
  (table) => [index('project_technologies_project_idx').on(table.projectId)]
);

export const caseStudies = pgTable(
  'case_studies',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    projectId: uuid('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    slug: text('slug').notNull(),
    overview: text('overview').notNull(),
    problemStatement: text('problem_statement').notNull().default(''),
    objectives: text('objectives').notNull().default(''),
    challenges: text('challenges').notNull().default(''),
    researchAndPlanning: text('research_and_planning').notNull().default(''),
    approach: text('approach').notNull().default(''),
    implementation: text('implementation').notNull().default(''),
    technologiesUsed: jsonb('technologies_used').$type<string[]>().notNull().default([]),
    keyFeatures: jsonb('key_features').$type<string[]>().notNull().default([]),
    results: text('results').notNull().default(''),
    lessonsLearned: text('lessons_learned').notNull().default(''),
    projectLinks: jsonb('project_links').$type<ProjectLinkItem[]>().notNull().default([]),
    publicationStatus: publicationStatusEnum('publication_status')
      .notNull()
      .default('draft'),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('case_studies_project_idx').on(table.projectId),
    uniqueIndex('case_studies_slug_idx').on(table.slug),
  ]
);

export const skillCategories = pgTable(
  'skill_categories',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    name: text('name').notNull(),
    slug: text('slug').notNull(),
    description: text('description').notNull().default(''),
    displayOrder: integer('display_order').notNull().default(0),
    isVisible: boolean('is_visible').notNull().default(true),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex('skill_categories_slug_idx').on(table.slug)]
);

export const skills = pgTable(
  'skills',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    categoryId: uuid('category_id').references(() => skillCategories.id, {
      onDelete: 'set null',
    }),
    name: text('name').notNull(),
    description: text('description').notNull().default(''),
    icon: text('icon').notNull().default(''),
    proficiencyLabel: text('proficiency_label').notNull().default(''),
    learningStatus: skillLearningStatusEnum('learning_status')
      .notNull()
      .default('production'),
    displayOrder: integer('display_order').notNull().default(0),
    isVisible: boolean('is_visible').notNull().default(true),
    publicationStatus: publicationStatusEnum('publication_status')
      .notNull()
      .default('published'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('skills_category_order_idx').on(table.categoryId, table.displayOrder)]
);

export const services = pgTable(
  'services',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    title: text('title').notNull(),
    slug: text('slug').notNull(),
    description: text('description').notNull(),
    icon: text('icon').notNull().default(''),
    startingPrice: text('starting_price').notNull().default(''),
    currency: text('currency').notNull().default('USD'),
    displayOrder: integer('display_order').notNull().default(0),
    isVisible: boolean('is_visible').notNull().default(true),
    publicationStatus: publicationStatusEnum('publication_status')
      .notNull()
      .default('published'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex('services_slug_idx').on(table.slug)]
);

export const serviceFeatures = pgTable(
  'service_features',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    serviceId: uuid('service_id')
      .notNull()
      .references(() => services.id, { onDelete: 'cascade' }),
    label: text('label').notNull(),
    displayOrder: integer('display_order').notNull().default(0),
  },
  (table) => [index('service_features_service_idx').on(table.serviceId)]
);

export const experience = pgTable('experience', {
  id: uuid('id').defaultRandom().primaryKey(),
  role: text('role').notNull(),
  organization: text('organization').notNull(),
  description: text('description').notNull().default(''),
  startDate: text('start_date').notNull(),
  endDate: text('end_date').notNull().default(''),
  isCurrent: boolean('is_current').notNull().default(false),
  location: text('location').notNull().default(''),
  workArrangement: text('work_arrangement').notNull().default(''),
  displayOrder: integer('display_order').notNull().default(0),
  isVisible: boolean('is_visible').notNull().default(true),
  publicationStatus: publicationStatusEnum('publication_status')
    .notNull()
    .default('draft'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const education = pgTable('education', {
  id: uuid('id').defaultRandom().primaryKey(),
  institution: text('institution').notNull(),
  qualification: text('qualification').notNull(),
  fieldOfStudy: text('field_of_study').notNull().default(''),
  description: text('description').notNull().default(''),
  startDate: text('start_date').notNull().default(''),
  endDate: text('end_date').notNull().default(''),
  credentialUrl: text('credential_url').notNull().default(''),
  certificateMediaId: uuid('certificate_media_id').references(() => mediaAssets.id, {
    onDelete: 'set null',
  }),
  displayOrder: integer('display_order').notNull().default(0),
  isVisible: boolean('is_visible').notNull().default(true),
  publicationStatus: publicationStatusEnum('publication_status')
    .notNull()
    .default('draft'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const certifications = pgTable('certifications', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  issuer: text('issuer').notNull(),
  issueDate: text('issue_date').notNull().default(''),
  expiryDate: text('expiry_date').notNull().default(''),
  credentialId: text('credential_id').notNull().default(''),
  credentialUrl: text('credential_url').notNull().default(''),
  certificateMediaId: uuid('certificate_media_id').references(() => mediaAssets.id, {
    onDelete: 'set null',
  }),
  description: text('description').notNull().default(''),
  displayOrder: integer('display_order').notNull().default(0),
  isVisible: boolean('is_visible').notNull().default(true),
  publicationStatus: publicationStatusEnum('publication_status')
    .notNull()
    .default('draft'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const testimonials = pgTable('testimonials', {
  id: uuid('id').defaultRandom().primaryKey(),
  personName: text('person_name').notNull(),
  role: text('role').notNull().default(''),
  organization: text('organization').notNull().default(''),
  testimonialText: text('testimonial_text').notNull(),
  avatarMediaId: uuid('avatar_media_id').references(() => mediaAssets.id, {
    onDelete: 'set null',
  }),
  websiteUrl: text('website_url').notNull().default(''),
  displayOrder: integer('display_order').notNull().default(0),
  publicationStatus: publicationStatusEnum('publication_status')
    .notNull()
    .default('draft'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const pricingPackages = pgTable('pricing_packages', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  description: text('description').notNull(),
  price: text('price').notNull(),
  currency: text('currency').notNull().default('USD'),
  billingType: text('billing_type').notNull().default('project'),
  ctaLabel: text('cta_label').notNull().default('Inquire'),
  ctaUrl: text('cta_url').notNull().default('/contact'),
  isFeatured: boolean('is_featured').notNull().default(false),
  isVisible: boolean('is_visible').notNull().default(true),
  displayOrder: integer('display_order').notNull().default(0),
  publicationStatus: publicationStatusEnum('publication_status')
    .notNull()
    .default('draft'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const pricingFeatures = pgTable(
  'pricing_features',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    packageId: uuid('package_id')
      .notNull()
      .references(() => pricingPackages.id, { onDelete: 'cascade' }),
    label: text('label').notNull(),
    displayOrder: integer('display_order').notNull().default(0),
  },
  (table) => [index('pricing_features_package_idx').on(table.packageId)]
);

export const faqs = pgTable('faqs', {
  id: uuid('id').defaultRandom().primaryKey(),
  question: text('question').notNull(),
  answer: text('answer').notNull(),
  category: text('category').notNull().default('General'),
  displayOrder: integer('display_order').notNull().default(0),
  publicationStatus: publicationStatusEnum('publication_status')
    .notNull()
    .default('draft'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const contactMessages = pgTable(
  'contact_messages',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    senderName: text('sender_name').notNull(),
    senderEmail: text('sender_email').notNull(),
    subject: text('subject').notNull(),
    message: text('message').notNull(),
    status: messageStatusEnum('status').notNull().default('unread'),
    ipHash: text('ip_hash').notNull().default(''),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('contact_messages_status_idx').on(table.status, table.createdAt)]
);

export const socialLinks = pgTable('social_links', {
  id: uuid('id').defaultRandom().primaryKey(),
  platform: text('platform').notNull(),
  label: text('label').notNull(),
  url: text('url').notNull(),
  icon: text('icon').notNull().default('link'),
  displayOrder: integer('display_order').notNull().default(0),
  isVisible: boolean('is_visible').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const seoMetadata = pgTable(
  'seo_metadata',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    pageKey: text('page_key').notNull(),
    title: text('title').notNull(),
    description: text('description').notNull(),
    ogTitle: text('og_title').notNull().default(''),
    ogDescription: text('og_description').notNull().default(''),
    ogImageUrl: text('og_image_url').notNull().default(''),
    canonicalUrl: text('canonical_url').notNull().default(''),
    robotsIndex: boolean('robots_index').notNull().default(true),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex('seo_metadata_page_key_idx').on(table.pageKey)]
);

export const adminActivityLogs = pgTable(
  'admin_activity_logs',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    actorEmail: text('actor_email').notNull(),
    action: text('action').notNull(),
    entityType: text('entity_type').notNull(),
    entityId: text('entity_id').notNull().default(''),
    summary: text('summary').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('admin_activity_logs_created_idx').on(table.createdAt)]
);
