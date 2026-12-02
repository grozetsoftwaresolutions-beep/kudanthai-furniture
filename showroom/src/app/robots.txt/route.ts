import { settings } from '@/lib/data'
export const dynamic = 'force-dynamic'
export async function GET() {
  const s = await settings(),
    domain = s.domain || process.env.NEXT_PUBLIC_SITE_URL
  return new Response(
    domain
      ? 'User-agent: *\nDisallow: /admin\nDisallow: /api\nDisallow: /preview\nSitemap: ' +
          domain +
          '/sitemap.xml'
      : 'User-agent: *\nDisallow: /',
    { headers: { 'Content-Type': 'text/plain' } },
  )
}
