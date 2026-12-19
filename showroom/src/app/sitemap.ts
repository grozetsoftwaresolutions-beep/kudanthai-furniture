import type { MetadataRoute } from 'next'
import { entries } from '@/lib/data'

export const dynamic = 'force-dynamic'

const SITE_URL = 'https://www.kudanthaifurniture.com'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPaths = [
    { path: '/', priority: 1, changeFrequency: 'weekly' as const },
    { path: '/collections', priority: 0.9, changeFrequency: 'weekly' as const },
    { path: '/manufacturing', priority: 0.8, changeFrequency: 'monthly' as const },
    { path: '/manufacturing/wooden-furniture', priority: 0.8, changeFrequency: 'monthly' as const },
    { path: '/gallery', priority: 0.7, changeFrequency: 'weekly' as const },
    { path: '/custom-furniture', priority: 0.8, changeFrequency: 'monthly' as const },
    { path: '/bulk-orders', priority: 0.8, changeFrequency: 'monthly' as const },
    { path: '/about', priority: 0.7, changeFrequency: 'monthly' as const },
    { path: '/contact', priority: 0.8, changeFrequency: 'monthly' as const },
    { path: '/privacy-policy', priority: 0.3, changeFrequency: 'yearly' as const },
  ]

  const now = new Date()
  const urls: MetadataRoute.Sitemap = staticPaths.map((item) => ({
    url: `${SITE_URL}${item.path}`,
    lastModified: now,
    changeFrequency: item.changeFrequency,
    priority: item.priority,
  }))

  try {
    const [categories, products] = await Promise.all([entries('categories'), entries('products')])
    for (const c of categories) {
      if (!c.slug) continue
      urls.push({
        url: `${SITE_URL}/collections/${c.slug}`,
        lastModified: now,
        changeFrequency: 'weekly',
        priority: c.parent ? 0.7 : 0.85,
      })
    }
    for (const p of products) {
      if (!p.slug) continue
      urls.push({
        url: `${SITE_URL}/products/${p.slug}`,
        lastModified: now,
        changeFrequency: 'weekly',
        priority: 0.75,
      })
    }
  } catch {
    // Keep static sitemap URLs available even if database is unreachable during build.
  }

  return urls
}
