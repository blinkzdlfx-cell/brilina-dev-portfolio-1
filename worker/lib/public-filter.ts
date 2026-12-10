import type { PublicationStatus } from '../../shared/validation';

export interface FilterableProject {
  id: string;
  title: string;
  slug: string;
  category: string;
  publicationStatus: PublicationStatus;
  featured: boolean;
  displayOrder: number;
  technologies: { name: string; category: string }[];
}

export function filterPublishedProjects<T extends FilterableProject>(
  items: T[],
  options?: { category?: string; technology?: string; featuredOnly?: boolean }
): T[] {
  const categoryFilter = options?.category?.trim().toLowerCase();
  const techFilter = options?.technology?.trim().toLowerCase();

  return items
    .filter((item) => item.publicationStatus === 'published')
    .filter((item) => (!options?.featuredOnly ? true : item.featured))
    .filter((item) =>
      categoryFilter && categoryFilter !== 'all'
        ? item.category.toLowerCase() === categoryFilter
        : true
    )
    .filter((item) =>
      techFilter && techFilter !== 'all'
        ? item.technologies.some((t) => t.name.toLowerCase() === techFilter)
        : true
    )
    .sort((a, b) => a.displayOrder - b.displayOrder);
}

export function filterPublishedVisible<
  T extends { publicationStatus: PublicationStatus; isVisible?: boolean; displayOrder: number }
>(items: T[]): T[] {
  return items
    .filter((item) => item.publicationStatus === 'published' && item.isVisible !== false)
    .sort((a, b) => a.displayOrder - b.displayOrder);
}
