import type { MetadataRoute } from 'next';
import { source } from '@/lib/source';

export const dynamic = 'force-static';

const SITE = 'https://docs.alcor.exchange';

// Every docs page, so search engines find a new one without waiting for a link to it.
export default function sitemap(): MetadataRoute.Sitemap {
  return source.getPages().map((page) => ({ url: `${SITE}${page.url === '/' ? '' : page.url}` }));
}
