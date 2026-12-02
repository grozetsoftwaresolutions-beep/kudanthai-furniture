import type { Entry, Settings } from './design'
import { photo } from './design'
export function productData(p: Entry, s: Settings) {
  const domain = s.domain || process.env.NEXT_PUBLIC_SITE_URL
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.title,
    description: p.description,
    sku: p.code || undefined,
    category: p.categories?.[0]?.title,
    image: domain && photo(p) ? new URL(photo(p), domain).href : undefined,
    ...(p.price != null
      ? {
          offers: {
            '@type': 'Offer',
            price: p.price,
            priceCurrency: 'INR',
            url: domain ? domain + '/products/' + p.slug : undefined,
          },
        }
      : {}),
  }
}
export function breadcrumbData(route: string[], title: string, origin?: string) {
  if (!origin) return null
  const list = [{ name: 'Home', url: origin }]
  if (route.length > 1) list.push({ name: 'Collections', url: origin + '/collections' })
  list.push({ name: title, url: origin + '/' + route.join('/') })
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: list.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  }
}
export function jsonScript(data: unknown) {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}
