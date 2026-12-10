import test from 'node:test';
import assert from 'node:assert/strict';
import { filterPublishedProjects, filterPublishedVisible } from './public-filter';

test('filterPublishedProjects excludes drafts and filters by category and technology', () => {
  const sample = [
    {
      id: '1',
      title: 'Beulah Foods',
      slug: 'beulah-foods',
      category: 'E-Commerce',
      publicationStatus: 'published' as const,
      featured: true,
      displayOrder: 2,
      technologies: [
        { name: 'Supabase', category: 'Backend' },
        { name: 'Paystack', category: 'Payments' },
      ],
    },
    {
      id: '2',
      title: 'Draft Work',
      slug: 'draft-work',
      category: 'E-Commerce',
      publicationStatus: 'draft' as const,
      featured: true,
      displayOrder: 1,
      technologies: [{ name: 'Supabase', category: 'Backend' }],
    },
    {
      id: '3',
      title: 'Your Portion',
      slug: 'your-portion',
      category: 'Mobile Application',
      publicationStatus: 'published' as const,
      featured: false,
      displayOrder: 1,
      technologies: [{ name: 'Flutter', category: 'Mobile' }],
    },
  ];

  const allPublished = filterPublishedProjects(sample);
  assert.deepEqual(
    allPublished.map((p) => p.slug),
    ['your-portion', 'beulah-foods']
  );

  const byTech = filterPublishedProjects(sample, { technology: 'Supabase' });
  assert.deepEqual(
    byTech.map((p) => p.slug),
    ['beulah-foods']
  );

  const featured = filterPublishedProjects(sample, { featuredOnly: true });
  assert.deepEqual(
    featured.map((p) => p.slug),
    ['beulah-foods']
  );
});

test('filterPublishedVisible hides unpublished and invisible records', () => {
  const rows = [
    { id: 'a', publicationStatus: 'published' as const, isVisible: true, displayOrder: 2 },
    { id: 'b', publicationStatus: 'published' as const, isVisible: false, displayOrder: 1 },
    { id: 'c', publicationStatus: 'unpublished' as const, isVisible: true, displayOrder: 0 },
  ];
  assert.deepEqual(
    filterPublishedVisible(rows).map((r) => r.id),
    ['a']
  );
});
