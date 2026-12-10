import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Code2, ExternalLink, Maximize2, PlayCircle } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { MediaImage } from '../components/shared/MediaImage';
import { PageReveal } from '../components/shared/MotionPrimitives';
import { publicApi } from '../services/api';
import type { CaseStudyItem, ProjectItem } from '../types/portfolio';

export function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [project, setProject] = useState<ProjectItem | null>(null);
  const [caseStudy, setCaseStudy] = useState<CaseStudyItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lightboxImage, setLightboxImage] = useState<{
    url: string;
    altText: string;
    caption: string;
  } | null>(null);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    setLoading(true);
    publicApi
      .projectBySlug(slug)
      .then((res) => {
        if (!active) return;
        setProject(res.project);
        setCaseStudy(res.caseStudy);
        setError(null);
        document.title = res.project.seoTitle || `${res.project.title} — Brilina Dev Portfolio`;
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Project not found.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="h-10 w-48 animate-pulse rounded-lg bg-[var(--bg-subtle)]" />
        <div className="mt-6 h-80 animate-pulse rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]" />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 lg:px-8">
        <h1 className="font-display text-2xl font-bold text-[var(--text-primary)]">
          Project not found
        </h1>
        <p className="mt-2 text-sm text-[var(--text-muted)]">
          {error || 'The requested project may be unpublished or moved.'}
        </p>
        <Button asChild variant="outline" className="mt-6">
          <Link to="/projects">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Projects</span>
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <PageReveal className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <Link
        to="/projects"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>All Projects</span>
      </Link>

      <header className="mt-6 space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
          <span className="font-medium text-[var(--accent)]">{project.category}</span>
          <span aria-hidden="true">·</span>
          <span className="capitalize">{project.projectStatus.replace('_', ' ')}</span>
          {project.projectDate && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{project.projectDate}</span>
            </>
          )}
        </div>

        <h1 className="font-display text-3xl font-bold tracking-tight text-balance text-[var(--text-primary)] sm:text-4xl">
          {project.title}
        </h1>

        <p className="text-base text-[var(--text-secondary)] leading-relaxed sm:text-lg">
          {project.shortDescription}
        </p>

        {/* Action links — rendered strictly only when supplied */}
        {(project.liveUrl || project.sourceUrl || project.demoVideoUrl) && (
          <div className="flex flex-wrap items-center gap-3 pt-2">
            {project.liveUrl && (
              <Button asChild>
                <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  <span>Live Website</span>
                </a>
              </Button>
            )}
            {project.sourceUrl && (
              <Button asChild variant="outline">
                <a href={project.sourceUrl} target="_blank" rel="noopener noreferrer">
                  <Code2 className="h-4 w-4" aria-hidden="true" />
                  <span>Source Code</span>
                </a>
              </Button>
            )}
            {project.demoVideoUrl && (
              <Button asChild variant="secondary">
                <a href={project.demoVideoUrl} target="_blank" rel="noopener noreferrer">
                  <PlayCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Demo Video</span>
                </a>
              </Button>
            )}
          </div>
        )}
      </header>

      {/* Primary Cover Visual */}
      <div className="mt-8">
        <MediaImage
          src={project.coverImage?.url}
          alt={project.coverImage?.altText || project.title}
          titleFallback={project.title}
          subtitleFallback={project.category}
          width={project.coverImage?.width}
          height={project.coverImage?.height}
          aspectClassName="aspect-[16/9]"
          priority
        />
      </div>

      {/* Technology Stack */}
      {project.technologies.length > 0 && (
        <section className="mt-10 border-t border-[var(--border-subtle)] pt-8">
          <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
            Technologies
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {project.technologies.map((tech) => (
              <div
                key={`${tech.category}-${tech.name}`}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3"
              >
                <p className="text-sm font-medium text-[var(--text-primary)]">{tech.name}</p>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">{tech.category}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Full Description */}
      {project.fullDescription && (
        <section className="mt-10 border-t border-[var(--border-subtle)] pt-8">
          <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
            Overview
          </h2>
          <div className="mt-3 space-y-4 text-sm text-[var(--text-secondary)] leading-relaxed sm:text-base whitespace-pre-line">
            {project.fullDescription}
          </div>
        </section>
      )}

      {/* Screenshot Gallery (Original Full Resolution + Lightbox) */}
      {project.images.length > 0 && (
        <section className="mt-10 border-t border-[var(--border-subtle)] pt-8">
          <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
            Screenshots
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2">
            {project.images.map((img) => (
              <figure
                key={img.id}
                className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
              >
                <button
                  type="button"
                  onClick={() =>
                    setLightboxImage({
                      url: img.url,
                      altText: img.altText || project.title,
                      caption: img.caption,
                    })
                  }
                  className="group relative block w-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                  aria-label={`Inspect ${img.altText || project.title} in fullscreen`}
                >
                  <img
                    src={img.url}
                    alt={img.altText || project.title}
                    width={img.width || undefined}
                    height={img.height || undefined}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="aspect-[16/10] w-full object-cover"
                  />
                  <span className="absolute right-3 top-3 rounded-md bg-black/65 p-1.5 text-white opacity-0 transition-opacity group-hover:opacity-100">
                    <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </button>
                {img.caption && (
                  <figcaption className="px-4 py-3 text-xs text-[var(--text-muted)]">
                    {img.caption}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* Optional Case Study */}
      {caseStudy && (
        <section className="mt-12 space-y-8 border-t border-[var(--border-subtle)] pt-10">
          <div>
            <p className="text-xs font-medium text-[var(--accent)]">Case Study</p>
            <h2 className="mt-1 font-display text-2xl font-bold text-[var(--text-primary)]">
              {caseStudy.title}
            </h2>
            <p className="mt-3 text-base text-[var(--text-secondary)] leading-relaxed whitespace-pre-line">
              {caseStudy.overview}
            </p>
          </div>

          {[
            { heading: 'Problem Statement', body: caseStudy.problemStatement },
            { heading: 'Objectives', body: caseStudy.objectives },
            { heading: 'Challenges', body: caseStudy.challenges },
            { heading: 'Research & Planning', body: caseStudy.researchAndPlanning },
            { heading: 'Approach', body: caseStudy.approach },
            { heading: 'Implementation', body: caseStudy.implementation },
            { heading: 'Results', body: caseStudy.results },
            { heading: 'Lessons Learned', body: caseStudy.lessonsLearned },
          ]
            .filter((block) => block.body && block.body.trim().length > 0)
            .map((block) => (
              <div
                key={block.heading}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
              >
                <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
                  {block.heading}
                </h3>
                <p className="mt-2.5 text-sm text-[var(--text-secondary)] leading-relaxed whitespace-pre-line">
                  {block.body}
                </p>
              </div>
            ))}

          {caseStudy.keyFeatures.length > 0 && (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
              <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
                Key Features
              </h3>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-[var(--text-secondary)]">
                {caseStudy.keyFeatures.map((feat, idx) => (
                  <li key={idx}>{feat}</li>
                ))}
              </ul>
            </div>
          )}

          {caseStudy.projectLinks.length > 0 && (
            <div className="flex flex-wrap gap-3">
              {caseStudy.projectLinks.map((lnk) => (
                <Button key={lnk.url} asChild variant="outline" size="sm">
                  <a href={lnk.url} target="_blank" rel="noopener noreferrer">
                    <span>{lnk.label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </Button>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Full-Resolution Lightbox Modal */}
      <Dialog open={Boolean(lightboxImage)} onOpenChange={(open) => !open && setLightboxImage(null)}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>{lightboxImage?.altText}</DialogTitle>
          </DialogHeader>
          {lightboxImage && (
            <div className="space-y-3">
              <img
                src={lightboxImage.url}
                alt={lightboxImage.altText}
                referrerPolicy="no-referrer"
                className="max-h-[70vh] w-full rounded-lg object-contain bg-[var(--bg-subtle)]"
              />
              {lightboxImage.caption && (
                <p className="text-sm text-[var(--text-muted)]">{lightboxImage.caption}</p>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </PageReveal>
  );
}
