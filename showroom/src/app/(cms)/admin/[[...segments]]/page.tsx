import { RootPage, generatePageMetadata } from '@payloadcms/next/views'
import config from '@payload-config'
import { importMap } from '../importMap'
import { redirect, notFound } from 'next/navigation'
type Props = {
  params: Promise<{ segments: string[] }>
  searchParams: Promise<Record<string, string | string[]>>
}
export const generateMetadata = (args: Props) => generatePageMetadata({ ...args, config })
const aliases: Record<string, string> = {
  dashboard: '/admin',
  homepage: '/admin/collections/pages?where[slug][equals]=home',
  sections: '/admin/collections/pages',
  banners: '/admin/collections/pages?where[slug][equals]=home',
  seo: '/admin/collections/pages',
  settings: '/admin/globals/settings',
}
export default async function Page(args: Props) {
  const { segments = [] } = await args.params
  const [key, ...rest] = segments
  const removed = [
    'users',
    'audit-logs',
    'enquiries',
    'attachments',
    'custom-orders',
    'bulk-orders',
    'gallery',
    'redirects',
    'navigation',
    'appearance',
  ]
  if (
    key === 'create-first-user' ||
    removed.includes(key) ||
    (key === 'collections' && removed.includes(rest[0]))
  )
    notFound()
  if (key && aliases[key]) redirect(aliases[key])
  if (['products', 'pages', 'categories', 'manufacturing', 'media', 'reviews'].includes(key))
    redirect(
      '/admin/collections/' +
        key +
        (rest.length
          ? '/' + rest.map((s) => (s === 'new' ? 'create' : encodeURIComponent(s))).join('/')
          : ''),
    )
  return RootPage({ ...args, config, importMap })
}
