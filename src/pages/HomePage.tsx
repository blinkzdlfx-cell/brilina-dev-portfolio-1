import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Code2, Layers, Sparkles } from 'lucide-react';
import { Button } from '../components/ui/button';
import { ProjectCard } from '../components/portfolio/ProjectCard';
import { MediaImage } from '../components/shared/MediaImage';
import { PageReveal, SectionReveal } from '../components/shared/MotionPrimitives';
import { usePageSeo, usePublicSite } from '../hooks/usePublicSite';
import { publicApi } from '../services/api';
import type { ProjectItem, SkillItem, TestimonialItem } from '../types/portfolio';

export function HomePage() {
  const { site } = usePublicSite();
  usePageSeo('home', 'Brilina Dev Portfolio');

  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [skills, setSkills] = useState<SkillItem[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      publicApi.projects({ featured: true }),
      publicApi.skills(),
      publicApi.testimonials(),
    ])
      .then(([projRes, skillRes, testRes]) => {
        if (!active) return;
        setProjects(projRes.items.slice(0, 6));
        setSkills(skillRes.skills.slice(0, 8));
        setTestimonials(testRes.items);
        setLoadError(null);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(err instanceof Error ? err.message : 'Unable to load portfolio content.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const hp = site?.homepage;
  const settings = site?.settings;
  const socialLinks = site?.socialLinks || [];

  return (
    <PageReveal>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="mb-6">
            <p className="text-xs font-medium tracking-wide text-[var(--accent)]">
              {hp?.heroEyebrow || 'Software Engineering & Product Delivery'}
            </p>
          </div>

          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="flex flex-col justify-between lg:col-span-7">
              <div>
                <h1 className="font-display text-4xl font-bold tracking-tight text-balance text-[var(--text-primary)] sm:text-5xl lg:text-[3.25rem] lg:leading-[1.12]">
                  {hp?.heroHeadline ||
                    'Building reliable web platforms, mobile apps, and practical business workflows.'}
                </h1>
                <p className="mt-6 max-w-2xl text-base text-[var(--text-secondary)] leading-relaxed sm:text-lg">
                  {hp?.heroSubheadline ||
                    'Brilina Dev designs and ships maintainable software across frontend interfaces, e-commerce integrations, and automated operational tools.'}
                </p>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Button asChild size="lg">
                  <Link to={hp?.primaryCtaUrl || '/projects'}>
                    <span>{hp?.primaryCtaLabel || 'Explore Projects'}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
                {hp?.secondaryCtaLabel && (
                  <Button asChild variant="outline" size="lg">
                    <Link to={hp.secondaryCtaUrl || '/contact'}>{hp.secondaryCtaLabel}</Link>
                  </Button>
                )}
              </div>

              {(settings?.availabilityStatus || socialLinks.length > 0) && (
                <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[var(--border-subtle)] pt-5 text-xs text-[var(--text-muted)]">
                  {settings?.availabilityStatus && <span>{settings.availabilityStatus}</span>}
                  {settings?.availabilityStatus && socialLinks.length > 0 && (
                    <span aria-hidden="true">·</span>
                  )}
                  {socialLinks.map((social) => (
                    <a
                      key={social.id}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-[var(--text-secondary)] hover:text-[var(--accent)] transition-colors"
                    >
                      <span>{social.label}</span>
                      <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                    </a>
                  ))}
                </div>
              )}
            </div>

            {/* Right Hero Architectural Panel */}
            <div className="lg:col-span-5">
              {settings?.profileImage?.downloadUrl ? (
                <MediaImage
                  src={settings.profileImage.downloadUrl}
                  alt={settings.profileImage.altText || settings.brandName}
                  width={settings.profileImage.width}
                  height={settings.profileImage.height}
                  aspectClassName="aspect-[4/3] lg:h-full lg:aspect-auto"
                  priority
                />
              ) : (
                <div className="flex h-full flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
                  <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
                    <span className="font-display text-sm font-semibold text-[var(--text-primary)]">
                      Portfolio Architecture
                    </span>
                    <Code2 className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                  </div>

                  <div className="my-6 space-y-5">
                    <div>
                      <p className="text-xs font-medium text-[var(--text-muted)]">
                        Core Delivery Areas
                      </p>
                      <p className="mt-1.5 text-sm font-medium text-[var(--text-primary)]">
                        E-Commerce Storefronts · Cross-Platform Mobile · Operational Automation
                      </p>
                    </div>
                    <div className="border-t border-[var(--border-subtle)] pt-4">
                      <p className="text-xs font-medium text-[var(--text-muted)]">
                        Reference Portfolio Works
                      </p>
                      <ul className="mt-2 space-y-2 text-sm text-[var(--text-secondary)]">
                        <li className="flex items-center justify-between">
                          <span>Beulah Foods</span>
                          <span className="font-mono text-xs text-[var(--text-muted)]">
                            E-Commerce
                          </span>
                        </li>
                        <li className="flex items-center justify-between">
                          <span>Your Portion</span>
                          <span className="font-mono text-xs text-[var(--text-muted)]">
                            Flutter / Dart
                          </span>
                        </li>
                        <li className="flex items-center justify-between">
                          <span>NELPRITAD CLIENTS</span>
                          <span className="font-mono text-xs text-[var(--text-muted)]">
                            Apps Script
                          </span>
                        </li>
                      </ul>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-4 text-xs text-[var(--text-muted)]">
                    <span>Reference builds · Production portfolio</span>
                    <Link
                      to="/projects"
                      className="font-medium text-[var(--accent)] hover:underline"
                    >
                      View all
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Featured Projects */}
      <SectionReveal className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
              {hp?.featuredSectionTitle || 'Selected Work'}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[var(--text-muted)] sm:text-base">
              {hp?.featuredSectionSubtitle ||
                'Reference projects managed directly through the portfolio CMS.'}
            </p>
          </div>
          <Link
            to="/projects"
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 text-sm font-medium text-[var(--accent)] hover:underline"
          >
            <span>All projects</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {loadError ? (
          <div className="mt-8 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-sm text-[var(--destructive)]">
            {loadError}
          </div>
        ) : loading ? (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-80 animate-pulse rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
              />
            ))}
          </div>
        ) : projects.length === 0 ? (
          <div className="mt-8 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center">
            <p className="text-sm text-[var(--text-muted)]">
              No featured projects are published yet. Publish projects from the Admin CMS to
              display them here.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </SectionReveal>

      {/* Skills & Technical Stack Highlight */}
      {settings?.sectionVisibility.skills !== false && skills.length > 0 && (
        <SectionReveal className="border-y border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
                  {hp?.skillsSectionTitle || 'Technical Stack'}
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-[var(--text-muted)] sm:text-base">
                  {hp?.skillsSectionSubtitle ||
                    'Technologies applied in completed work alongside areas of active exploration.'}
                </p>
              </div>
              <Link
                to="/about"
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 text-sm font-medium text-[var(--accent)] hover:underline"
              >
                <span>Full capabilities</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {skills.map((skill) => (
                <div
                  key={skill.id}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
                      {skill.name}
                    </h3>
                    <span className="text-xs font-medium text-[var(--text-muted)] whitespace-nowrap shrink-0">
                      {skill.learningStatus === 'learning' ? 'Exploring' : 'Project-proven'}
                    </span>
                  </div>
                  {skill.description && (
                    <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                      {skill.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </SectionReveal>
      )}

      {/* About Preview */}
      <SectionReveal className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 gap-8 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-8">
            <div className="flex items-center gap-2 text-xs font-medium text-[var(--accent)]">
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              <span>About Brilina Dev</span>
            </div>
            <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-balance text-[var(--text-primary)] sm:text-3xl">
              {hp?.aboutPreviewHeading ||
                'Focused on clarity, maintainability, and real-world utility'}
            </h2>
            <p className="mt-4 max-w-2xl text-sm text-[var(--text-secondary)] leading-relaxed sm:text-base">
              {hp?.aboutPreviewBody ||
                'Every build starts with understanding the operational problem—whether launching an e-commerce storefront, shipping a cross-platform mobile experience, or streamlining client workflows.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
            <Button asChild variant="outline">
              <Link to="/about">Read full profile</Link>
            </Button>
            <Button asChild variant="secondary">
              <Link to="/services">View services</Link>
            </Button>
          </div>
        </div>
      </SectionReveal>

      {/* Testimonials — Rendered ONLY when published testimonials exist */}
      {settings?.sectionVisibility.testimonials !== false && testimonials.length > 0 && (
        <SectionReveal className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
              Endorsements
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {testimonials.map((t) => (
                <blockquote
                  key={t.id}
                  className="flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-6"
                >
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    "{t.testimonialText}"
                  </p>
                  <footer className="mt-5 border-t border-[var(--border-subtle)] pt-4 text-xs">
                    <p className="font-semibold text-[var(--text-primary)]">{t.personName}</p>
                    {(t.role || t.organization) && (
                      <p className="mt-0.5 text-[var(--text-muted)]">
                        {[t.role, t.organization].filter(Boolean).join(' · ')}
                      </p>
                    )}
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </SectionReveal>
      )}

      {/* Contact CTA */}
      <SectionReveal className="border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="flex flex-col items-start justify-between gap-6 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 sm:flex-row sm:items-center sm:p-10">
            <div className="max-w-xl">
              <h2 className="font-display text-2xl font-bold tracking-tight text-balance text-[var(--text-primary)]">
                {hp?.contactCtaHeading || 'Have a project or workflow challenge in mind?'}
              </h2>
              <p className="mt-2 text-sm text-[var(--text-secondary)] sm:text-base">
                {hp?.contactCtaBody ||
                  'Share your scope, timeline, or technical requirements through the inquiry form.'}
              </p>
            </div>
            <Button asChild size="lg">
              <Link to="/contact">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>{hp?.contactCtaLabel || 'Contact Brilina'}</span>
              </Link>
            </Button>
          </div>
        </div>
      </SectionReveal>
    </PageReveal>
  );
}
