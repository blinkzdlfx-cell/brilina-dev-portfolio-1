import { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { ProjectCard } from '../components/portfolio/ProjectCard';
import { PageReveal } from '../components/shared/MotionPrimitives';
import { Input } from '../components/ui/input';
import { usePageSeo } from '../hooks/usePublicSite';
import { cn } from '../lib/utils';
import { publicApi } from '../services/api';
import type { ProjectItem } from '../types/portfolio';

export function ProjectsPage() {
  usePageSeo('projects', 'Projects — Brilina Dev Portfolio');

  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedTech, setSelectedTech] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    publicApi
      .projects()
      .then((res) => {
        if (!active) return;
        setProjects(res.items);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load projects.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => {
    const set = new Set(projects.map((p) => p.category).filter(Boolean));
    return ['all', ...Array.from(set)];
  }, [projects]);

  const technologies = useMemo(() => {
    const set = new Set<string>();
    for (const p of projects) {
      for (const t of p.technologies) {
        if (t.name) set.add(t.name);
      }
    }
    return ['all', ...Array.from(set)];
  }, [projects]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((p) => {
      const matchCat =
        selectedCategory === 'all' ||
        p.category.toLowerCase() === selectedCategory.toLowerCase();
      const matchTech =
        selectedTech === 'all' ||
        p.technologies.some((t) => t.name.toLowerCase() === selectedTech.toLowerCase());
      const matchQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.technologies.some((t) => t.name.toLowerCase().includes(q));
      return matchCat && matchTech && matchQuery;
    });
  }, [projects, selectedCategory, selectedTech, searchQuery]);

  return (
    <PageReveal className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl font-bold tracking-tight text-balance text-[var(--text-primary)] sm:text-4xl">
          Projects
        </h1>
        <p className="mt-3 text-base text-[var(--text-secondary)] leading-relaxed">
          Published portfolio builds across web platforms, mobile software, and operational
          automation.
        </p>
      </div>

      {/* Filters Toolbar */}
      <div className="mt-8 space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by category">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={cn(
                    'whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]',
                    active
                      ? 'bg-[var(--accent)] text-[var(--accent-foreground)]'
                      : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  )}
                >
                  {cat === 'all' ? 'All Categories' : cat}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-64">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search projects or stack..."
              aria-label="Search projects"
              className="pl-9"
            />
          </div>
        </div>

        {technologies.length > 1 && (
          <div className="flex flex-wrap items-center gap-1.5 border-t border-[var(--border-subtle)] pt-3" role="group" aria-label="Filter by technology">
            <span className="mr-2 text-xs font-medium text-[var(--text-muted)]">
              Technology:
            </span>
            {technologies.map((tech) => {
              const active = selectedTech === tech;
              return (
                <button
                  key={tech}
                  type="button"
                  onClick={() => setSelectedTech(tech)}
                  className={cn(
                    'whitespace-nowrap shrink-0 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]',
                    active
                      ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                      : 'border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                  )}
                >
                  {tech === 'all' ? 'All' : tech}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Results */}
      {error ? (
        <div className="mt-8 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-sm text-[var(--destructive)]">
          {error}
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
      ) : filtered.length === 0 ? (
        <div className="mt-8 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center">
          <p className="text-sm text-[var(--text-muted)]">
            No published projects match the selected filters.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </PageReveal>
  );
}
