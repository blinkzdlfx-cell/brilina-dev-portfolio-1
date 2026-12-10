import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import type { ProjectItem } from '../../types/portfolio';
import { MediaImage } from '../shared/MediaImage';

const STATUS_LABELS: Record<ProjectItem['projectStatus'], string> = {
  completed: 'Completed',
  in_progress: 'In progress',
  archived: 'Archived',
  concept: 'Concept',
};

export function ProjectCard({ project }: { project: ProjectItem }) {
  const fullStackLine = project.technologies.map((t) => t.name).join(' · ');
  const visibleTechs = project.technologies.slice(0, 3).map((t) => t.name);
  const remainingCount = Math.max(0, project.technologies.length - visibleTechs.length);
  const compactStackLine =
    visibleTechs.length > 0
      ? `${visibleTechs.join(' · ')}${remainingCount > 0 ? ` +${remainingCount}` : ''}`
      : 'Stack managed in CMS';

  return (
    <motion.article
      whileHover={{ y: -3 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      className="group flex flex-col overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] transition-colors hover:border-[var(--border-strong)]"
    >
      <Link to={`/projects/${project.slug}`} className="block p-3 pb-0">
        <MediaImage
          src={project.coverImage?.url}
          alt={project.coverImage?.altText || project.title}
          titleFallback={project.title}
          subtitleFallback={project.category}
          captionFallback={visibleTechs.join(' · ') || 'Production build'}
          width={project.coverImage?.width}
          height={project.coverImage?.height}
          aspectClassName="aspect-[16/10]"
        />
      </Link>

      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          {/* Unboxed zero-pill metadata line */}
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
            <span className="font-medium text-[var(--text-secondary)]">{project.category}</span>
            <span aria-hidden="true">·</span>
            <span>{STATUS_LABELS[project.projectStatus]}</span>
            {project.projectDate && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{project.projectDate}</span>
              </>
            )}
          </div>

          <h3 className="mt-2 font-display text-xl font-semibold tracking-tight text-[var(--text-primary)]">
            <Link
              to={`/projects/${project.slug}`}
              className="hover:text-[var(--accent)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded-xs"
            >
              {project.title}
            </Link>
          </h3>

          <p className="mt-2.5 text-sm text-[var(--text-secondary)] leading-relaxed line-clamp-3">
            {project.shortDescription}
          </p>
        </div>

        <div className="mt-5 border-t border-[var(--border-subtle)] pt-4 flex items-center justify-between gap-4">
          <p className="text-xs font-mono text-[var(--text-muted)]" title={fullStackLine}>
            {compactStackLine}
          </p>
          <Link
            to={`/projects/${project.slug}`}
            className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 text-xs font-semibold text-[var(--accent)] hover:underline"
          >
            <span>Details</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
