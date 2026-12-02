import 'server-only'
import { cache } from 'react'
import { getPayload } from 'payload'
import config from '@payload-config'
import { draftMode, headers } from 'next/headers'
import type { Settings, Entry } from './design'
export const database = cache(() => getPayload({ config }))
const preview = cache(async () => {
  if (!(await draftMode()).isEnabled) return false
  const p = await database()
  const { user } = await p.auth({ headers: await headers() })
  return !!user && ['owner', 'editor'].includes(user.role)
})
export const settings = cache(async () => {
  const p = await database()
  return (await p.findGlobal({
    slug: 'settings',
    draft: await preview(),
    depth: 1,
  })) as unknown as Settings
})
export const entries = cache(async (collection: string): Promise<Entry[]> => {
  const p = await database(),
    draft = await preview()
  const result = await p.find({
    collection,
    draft,
    depth: 2,
    pagination: false,
    overrideAccess: draft,
    sort: collection === 'pages' ? 'title' : 'order',
    ...(draft ? {} : { where: { _status: { equals: 'published' } } }),
  })
  return result.docs as unknown as Entry[]
})
export const bySlug = cache(async (collection: string, slug: string) => {
  const draft = await preview(),
    p = await database()
  const result = await p.find({
    collection,
    draft,
    overrideAccess: draft,
    where: { slug: { equals: slug }, ...(draft ? {} : { _status: { equals: 'published' } }) },
    limit: 1,
    depth: 2,
  })
  return result.docs[0] as unknown as Entry | undefined
})
export async function oldAddress(path: string) {
  const found = new Set([path])
  const p = await database()
  let destination = path
  let permanent = true
  while (found.size <= 10) {
    const {
      docs: [record],
    } = await p.find({
      collection: 'redirects',
      depth: 0,
      limit: 1,
      where: { fromPath: { equals: destination }, enabled: { equals: true } },
    })
    if (!record) return destination === path ? null : { destination, permanent }
    if (found.has(record.toPath)) return null
    destination = record.toPath
    permanent = permanent && record.permanent
    found.add(destination)
  }
  return null
}
