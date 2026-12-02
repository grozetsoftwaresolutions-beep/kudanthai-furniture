import {
  APIError,
  type CollectionBeforeDeleteHook,
  type CollectionBeforeChangeHook,
  type Field,
  type PayloadRequest,
} from 'payload'
async function requireAnotherOwner(req: PayloadRequest, id: string | number) {
  const { totalDocs } = await req.payload.count({
    collection: 'users',
    req,
    where: { role: { equals: 'owner' }, id: { not_equals: id } },
  })
  if (!totalDocs) throw new APIError('Keep at least one owner account.', 400)
}
export const keepOwnerOnChange: CollectionBeforeChangeHook = async ({ originalDoc, data, req }) => {
  if (originalDoc?.role === 'owner' && data.role && data.role !== 'owner')
    await requireAnotherOwner(req, originalDoc.id)
  return data
}
export const keepOwnerOnDelete: CollectionBeforeDeleteHook = async ({ id, req }) => {
  const user = await req.payload.findByID({ collection: 'users', id, req, depth: 0 })
  if (user.role === 'owner') await requireAnotherOwner(req, id)
}
const corePages = new Set([
  'home',
  'collections',
  'manufacturing',
  'custom-furniture',
  'bulk-orders',
  'about',
  'contact',
  'enquiry',
  'privacy-policy',
  'terms-and-conditions',
])
export const keepCoreSlug: CollectionBeforeChangeHook = ({ originalDoc, data }) => {
  if (originalDoc && corePages.has(originalDoc.slug) && data.slug && originalDoc.slug !== data.slug)
    throw new APIError('This main page has a fixed web address.', 400)
  return data
}
export const keepCorePage: CollectionBeforeDeleteHook = async ({ id, req }) => {
  const page = await req.payload.findByID({ collection: 'pages', id, req, depth: 0 })
  if (corePages.has(page.slug))
    throw new APIError(
      'Main showroom pages must remain available. Edit their sections instead.',
      400,
    )
}
export const keepCategory: CollectionBeforeDeleteHook = async ({ id, req }) => {
  for (const draft of [false, true]) {
    const used = await req.payload.find({
      collection: 'products',
      req,
      draft,
      depth: 0,
      limit: 1,
      where: { or: [{ categories: { in: [id] } }, { subcategories: { in: [id] } }] },
    })
    const children = await req.payload.find({
      collection: 'categories',
      req,
      draft,
      depth: 0,
      limit: 1,
      where: { parent: { equals: id } },
    })
    if (used.totalDocs || children.totalDocs)
      throw new APIError(
        'Move the products and child categories before deleting this category.',
        400,
      )
  }
}
const mediaFields = new Set([
  'image',
  'mobileImage',
  'socialImage',
  'logo',
  'footerLogo',
  'favicon',
  'showroomPhoto',
])
function usesMedia(value: unknown, id: string | number): boolean {
  if (!value || typeof value !== 'object') return false
  if (Array.isArray(value)) return value.some((v) => usesMedia(v, id))
  const record = value as Record<string, unknown>
  if (record.relationTo === 'media' && String(record.value) === String(id)) return true
  return Object.entries(record).some(
    ([key, v]) => (mediaFields.has(key) && String(v) === String(id)) || usesMedia(v, id),
  )
}
export const keepMedia: CollectionBeforeDeleteHook = async ({ id, req }) => {
  for (const draft of [false, true]) {
    const s = await req.payload.findGlobal({ slug: 'settings', req, draft, depth: 0 })
    if (usesMedia(s, id))
      throw new APIError('This image is used in business settings. Replace it first.', 400)
    for (const collection of ['pages', 'products', 'categories', 'gallery', 'manufacturing']) {
      let page = 1
      for (;;) {
        const batch = await req.payload.find({ collection, draft, req, page, limit: 100, depth: 0 })
        if (batch.docs.some((doc) => usesMedia(doc, id)))
          throw new APIError(
            'This photograph is still used in ' + collection + '. Replace it before deleting.',
            400,
          )
        if (!batch.hasNextPage) break
        page++
      }
    }
  }
}
export const validParent: CollectionBeforeChangeHook = async ({ originalDoc, data, req }) => {
  if (!data.parent) return data
  const seen = new Set<string>(originalDoc ? [String(originalDoc.id)] : [])
  let id: string | number | undefined =
    typeof data.parent === 'object' ? data.parent.id : data.parent
  while (id) {
    if (seen.has(String(id)))
      throw new APIError('A category cannot be its own parent or descendant.', 400)
    seen.add(String(id))
    const parent: Record<string, unknown> = await req.payload.findByID({
      collection: 'categories',
      id,
      req,
      depth: 0,
    })
    id = parent.parent as string | number | undefined
  }
  return data
}
export const navGuard = (rows: unknown) =>
  (Array.isArray(rows) && rows.some((n) => n.href === '/manufacturing' && n.visible !== false)) ||
  'Keep Manufacturing visible in the main navigation.'
export function applyNavGuard(fields: Field[]): Field[] {
  return fields.map((field) =>
    field.type === 'array' && field.name === 'nav'
      ? { ...field, validate: (v: unknown) => navGuard(v) }
      : field,
  )
}
export function auditActor(req: PayloadRequest) {
  return req.user?.email || 'System'
}
