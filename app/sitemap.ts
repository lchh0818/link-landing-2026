import type { MetadataRoute } from 'next';
import { eventRepository } from '@/lib/events';
import { navigation, site } from '@/lib/site';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const reviews = await eventRepository.listArchivedEvents();
  const paths = ['/', ...navigation.map(({ href }) => href), ...reviews.map(({ year }) => `/review/${year}`)];
  return paths.map((path) => ({ url: new URL(path, site.url).href }));
}
