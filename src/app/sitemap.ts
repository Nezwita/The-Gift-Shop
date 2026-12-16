import type { MetadataRoute } from 'next';
import { getCities, slugify } from '@/lib/data';
import { getJournalPosts } from '@/lib/journal';
import { absoluteUrl } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const journalPosts = getJournalPosts();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: absoluteUrl('/'), changeFrequency: 'weekly', priority: 1 },
    { url: absoluteUrl('/cities'), changeFrequency: 'weekly', priority: 0.9 },
    { url: absoluteUrl('/gifts'), changeFrequency: 'weekly', priority: 0.9 },
    { url: absoluteUrl('/journal'), changeFrequency: 'weekly', priority: 0.8 },
    { url: absoluteUrl('/our-story'), changeFrequency: 'monthly', priority: 0.6 },
  ];

  const cityRoutes: MetadataRoute.Sitemap = getCities().map((city) => ({
    url: absoluteUrl(`/cities/${slugify(city.city)}`),
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  const journalRoutes: MetadataRoute.Sitemap = journalPosts.map((post) => ({
    url: absoluteUrl(`/journal/${post.slug}`),
    lastModified: post.lastUpdated ? new Date(post.lastUpdated) : undefined,
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  return [...staticRoutes, ...cityRoutes, ...journalRoutes];
}
