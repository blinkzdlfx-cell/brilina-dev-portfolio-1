import { asc, desc, eq, sql } from 'drizzle-orm';
import * as schema from '../../db/schema/index';
import {
  STARTER_ABOUT_CONTENT,
  STARTER_HOMEPAGE_CONTENT,
  STARTER_PROJECTS,
  STARTER_SEO_METADATA,
  STARTER_SERVICES,
  STARTER_SITE_SETTINGS,
  STARTER_SKILL_CATEGORIES,
  STARTER_SKILLS,
  STARTER_SOCIAL_LINKS,
} from '../../db/seed/starter';
import type { PortfolioDatabase } from '../lib/db';
import { filterPublishedProjects } from '../lib/public-filter';

export async function logAdminActivity(
  db: PortfolioDatabase,
  actorEmail: string,
  action: string,
  entityType: string,
  entityId: string,
  summary: string
) {
  await db.insert(schema.adminActivityLogs).values({
    actorEmail,
    action,
    entityType,
    entityId,
    summary,
  });
}

export async function getPublicSiteBundle(db: PortfolioDatabase | null) {
  if (!db) {
    return {
      settings: {
        ...STARTER_SITE_SETTINGS,
        profileImage: null,
      },
      homepage: STARTER_HOMEPAGE_CONTENT,
      about: STARTER_ABOUT_CONTENT,
      socialLinks: STARTER_SOCIAL_LINKS,
      seo: STARTER_SEO_METADATA,
      dataSource: 'starter_preview' as const,
    };
  }

  const [settingsRows, homepageRows, aboutRows, socialRows, seoRows] = await Promise.all([
    db.select().from(schema.siteSettings).limit(1),
    db.select().from(schema.homepageContent).limit(1),
    db.select().from(schema.aboutContent).limit(1),
    db
      .select()
      .from(schema.socialLinks)
      .where(eq(schema.socialLinks.isVisible, true))
      .orderBy(asc(schema.socialLinks.displayOrder)),
    db.select().from(schema.seoMetadata),
  ]);

  const settings = settingsRows[0] ?? STARTER_SITE_SETTINGS;
  let profileImage = null;
  if (settings.profileImageId) {
    const [asset] = await db
      .select()
      .from(schema.mediaAssets)
      .where(eq(schema.mediaAssets.id, settings.profileImageId))
      .limit(1);
    if (asset && asset.visibility === 'public') {
      profileImage = asset;
    }
  }

  return {
    settings: {
      ...settings,
      profileImage,
    },
    homepage: homepageRows[0] ?? STARTER_HOMEPAGE_CONTENT,
    about: aboutRows[0] ?? STARTER_ABOUT_CONTENT,
    socialLinks: socialRows,
    seo: seoRows.length > 0 ? seoRows : STARTER_SEO_METADATA,
    dataSource: 'neon' as const,
  };
}

export async function getPublicProjectsList(
  db: PortfolioDatabase | null,
  filters: { category?: string; technology?: string; featuredOnly?: boolean }
) {
  if (!db) {
    const mapped = STARTER_PROJECTS.map((p) => ({
      ...p,
      coverImage: null,
      images: [],
      hasCaseStudy: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }));
    return filterPublishedProjects(mapped, filters);
  }

  const [projectRows, techRows, imageRows, mediaRows, caseStudyRows] = await Promise.all([
    db
      .select()
      .from(schema.projects)
      .where(eq(schema.projects.publicationStatus, 'published'))
      .orderBy(asc(schema.projects.displayOrder), desc(schema.projects.createdAt)),
    db
      .select()
      .from(schema.projectTechnologies)
      .orderBy(asc(schema.projectTechnologies.displayOrder)),
    db
      .select()
      .from(schema.projectImages)
      .orderBy(asc(schema.projectImages.displayOrder)),
    db
      .select()
      .from(schema.mediaAssets)
      .where(eq(schema.mediaAssets.visibility, 'public')),
    db
      .select({ id: schema.caseStudies.id, projectId: schema.caseStudies.projectId })
      .from(schema.caseStudies)
      .where(eq(schema.caseStudies.publicationStatus, 'published')),
  ]);

  const mediaMap = new Map(mediaRows.map((m) => [m.id, m]));
  const caseStudyProjectIds = new Set(caseStudyRows.map((c) => c.projectId));

  const assembled = projectRows.map((project) => {
    const technologies = techRows
      .filter((t) => t.projectId === project.id)
      .map((t) => ({ name: t.name, category: t.category }));

    const attachedImages = imageRows
      .filter((img) => img.projectId === project.id)
      .map((img) => {
        const asset = mediaMap.get(img.mediaAssetId);
        return asset
          ? {
              id: img.id,
              mediaAssetId: img.mediaAssetId,
              url: asset.downloadUrl,
              thumbnailUrl: asset.thumbnailUrl,
              altText: img.altText || asset.altText || project.title,
              caption: img.caption || asset.caption || '',
              isCover: img.isCover,
              width: asset.width,
              height: asset.height,
            }
          : null;
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);

    const coverAsset = project.coverImageId ? mediaMap.get(project.coverImageId) : null;
    const coverImage = coverAsset
      ? {
          id: coverAsset.id,
          url: coverAsset.downloadUrl,
          thumbnailUrl: coverAsset.thumbnailUrl,
          altText: coverAsset.altText || project.title,
          width: coverAsset.width,
          height: coverAsset.height,
        }
      : attachedImages.find((img) => img.isCover) || attachedImages[0] || null;

    return {
      ...project,
      technologies,
      images: attachedImages,
      coverImage,
      hasCaseStudy: caseStudyProjectIds.has(project.id),
    };
  });

  return filterPublishedProjects(assembled, filters);
}

export async function getPublicProjectBySlug(
  db: PortfolioDatabase | null,
  slug: string
) {
  const list = await getPublicProjectsList(db, {});
  const project = list.find((item) => item.slug === slug);
  if (!project) return null;

  if (!db) {
    return { project, caseStudy: null };
  }

  const [caseStudy] = await db
    .select()
    .from(schema.caseStudies)
    .where(eq(schema.caseStudies.projectId, project.id))
    .limit(1);

  return {
    project,
    caseStudy:
      caseStudy && caseStudy.publicationStatus === 'published' ? caseStudy : null,
  };
}

export async function getPublicSkillsData(db: PortfolioDatabase | null) {
  if (!db) {
    return {
      categories: STARTER_SKILL_CATEGORIES,
      skills: STARTER_SKILLS,
    };
  }

  const [categories, skillsList] = await Promise.all([
    db
      .select()
      .from(schema.skillCategories)
      .where(eq(schema.skillCategories.isVisible, true))
      .orderBy(asc(schema.skillCategories.displayOrder)),
    db
      .select()
      .from(schema.skills)
      .where(eq(schema.skills.publicationStatus, 'published'))
      .orderBy(asc(schema.skills.displayOrder)),
  ]);

  return {
    categories,
    skills: skillsList.filter((s) => s.isVisible),
  };
}

export async function getPublicServicesData(db: PortfolioDatabase | null) {
  if (!db) {
    return STARTER_SERVICES;
  }

  const [serviceRows, featureRows] = await Promise.all([
    db
      .select()
      .from(schema.services)
      .where(eq(schema.services.publicationStatus, 'published'))
      .orderBy(asc(schema.services.displayOrder)),
    db
      .select()
      .from(schema.serviceFeatures)
      .orderBy(asc(schema.serviceFeatures.displayOrder)),
  ]);

  return serviceRows
    .filter((s) => s.isVisible)
    .map((service) => ({
      ...service,
      deliverables: featureRows
        .filter((f) => f.serviceId === service.id)
        .map((f) => f.label),
    }));
}

export async function getPublicCredentialsData(db: PortfolioDatabase | null) {
  if (!db) {
    return {
      experience: [],
      education: [],
      certifications: [],
    };
  }

  const [expRows, eduRows, certRows, mediaRows] = await Promise.all([
    db
      .select()
      .from(schema.experience)
      .where(eq(schema.experience.publicationStatus, 'published'))
      .orderBy(asc(schema.experience.displayOrder)),
    db
      .select()
      .from(schema.education)
      .where(eq(schema.education.publicationStatus, 'published'))
      .orderBy(asc(schema.education.displayOrder)),
    db
      .select()
      .from(schema.certifications)
      .where(eq(schema.certifications.publicationStatus, 'published'))
      .orderBy(asc(schema.certifications.displayOrder)),
    db
      .select()
      .from(schema.mediaAssets)
      .where(eq(schema.mediaAssets.visibility, 'public')),
  ]);

  const mediaMap = new Map(mediaRows.map((m) => [m.id, m]));

  return {
    experience: expRows.filter((e) => e.isVisible),
    education: eduRows
      .filter((e) => e.isVisible)
      .map((e) => ({
        ...e,
        certificateMedia: e.certificateMediaId ? mediaMap.get(e.certificateMediaId) ?? null : null,
      })),
    certifications: certRows
      .filter((c) => c.isVisible)
      .map((c) => ({
        ...c,
        certificateMedia: c.certificateMediaId ? mediaMap.get(c.certificateMediaId) ?? null : null,
      })),
  };
}

export async function getPublicTestimonialsData(db: PortfolioDatabase | null) {
  if (!db) return [];

  const [rows, mediaRows] = await Promise.all([
    db
      .select()
      .from(schema.testimonials)
      .where(eq(schema.testimonials.publicationStatus, 'published'))
      .orderBy(asc(schema.testimonials.displayOrder)),
    db
      .select()
      .from(schema.mediaAssets)
      .where(eq(schema.mediaAssets.visibility, 'public')),
  ]);

  const mediaMap = new Map(mediaRows.map((m) => [m.id, m]));

  return rows.map((t) => ({
    ...t,
    avatarMedia: t.avatarMediaId ? mediaMap.get(t.avatarMediaId) ?? null : null,
  }));
}

export async function getPublicPricingData(db: PortfolioDatabase | null) {
  if (!db) return [];

  const [packages, features] = await Promise.all([
    db
      .select()
      .from(schema.pricingPackages)
      .where(eq(schema.pricingPackages.publicationStatus, 'published'))
      .orderBy(asc(schema.pricingPackages.displayOrder)),
    db
      .select()
      .from(schema.pricingFeatures)
      .orderBy(asc(schema.pricingFeatures.displayOrder)),
  ]);

  return packages
    .filter((pkg) => pkg.isVisible)
    .map((pkg) => ({
      ...pkg,
      features: features
        .filter((f) => f.packageId === pkg.id)
        .map((f) => f.label),
    }));
}

export async function getPublicFaqsData(db: PortfolioDatabase | null) {
  if (!db) return [];

  return db
    .select()
    .from(schema.faqs)
    .where(eq(schema.faqs.publicationStatus, 'published'))
    .orderBy(asc(schema.faqs.displayOrder));
}

export async function getAdminDashboardStats(db: PortfolioDatabase) {
  const [
    publishedProjects,
    draftProjects,
    publishedCaseStudies,
    skillsCount,
    servicesCount,
    unreadMessages,
    recentLogs,
  ] = await Promise.all([
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(schema.projects)
      .where(eq(schema.projects.publicationStatus, 'published')),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(schema.projects)
      .where(eq(schema.projects.publicationStatus, 'draft')),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(schema.caseStudies)
      .where(eq(schema.caseStudies.publicationStatus, 'published')),
    db.select({ count: sql<number>`count(*)::int` }).from(schema.skills),
    db.select({ count: sql<number>`count(*)::int` }).from(schema.services),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(schema.contactMessages)
      .where(eq(schema.contactMessages.status, 'unread')),
    db
      .select()
      .from(schema.adminActivityLogs)
      .orderBy(desc(schema.adminActivityLogs.createdAt))
      .limit(12),
  ]);

  return {
    counts: {
      publishedProjects: publishedProjects[0]?.count ?? 0,
      draftProjects: draftProjects[0]?.count ?? 0,
      publishedCaseStudies: publishedCaseStudies[0]?.count ?? 0,
      skills: skillsCount[0]?.count ?? 0,
      services: servicesCount[0]?.count ?? 0,
      unreadMessages: unreadMessages[0]?.count ?? 0,
    },
    recentActivity: recentLogs,
  };
}
