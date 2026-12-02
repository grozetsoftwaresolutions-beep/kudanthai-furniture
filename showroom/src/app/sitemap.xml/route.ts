import { entries, settings } from '@/lib/data'
export const dynamic = 'force-dynamic'
export async function GET() {
  const s = await settings(),
    domain = s.domain || process.env.NEXT_PUBLIC_SITE_URL
  const lists = await Promise.all(['pages', 'categories', 'products'].map(entries))
  const urls = domain
    ? lists.flatMap((docs, i) =>
        docs
          .filter((doc) => !doc.noIndex)
          .map(
            (d) =>
              new URL(
                ['/', '/collections/', '/products/'][i] +
                  (d.slug === 'home' ? '' : encodeURIComponent(d.slug)),
                domain,
              ).href,
          ),
      )
    : []
  return new Response(
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      urls.map((u) => '<url><loc>' + u.replace(/&/g, '&amp;') + '</loc></url>').join('') +
      '</urlset>',
    { headers: { 'Content-Type': 'application/xml' } },
  )
}
