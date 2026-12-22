import {
  keepCoreSlug,
  keepCorePage,
  keepCategory,
  keepMedia,
  collectMediaIds,
  cleanupUnusedMedia,
  validParent,
  applyNavGuard,
  keepOwnerOnChange,
  keepOwnerOnDelete,
} from './guards'
import { appearanceFields, times } from './presentation'
import { csvCell } from '../lib/csv'
import { contentPathIsSafe } from '../lib/design'
import { APIError, type CollectionBeforeValidateHook, type CollectionConfig, type Field, type GlobalConfig } from 'payload'
import {
  area,
  buttons,
  choice,
  content,
  editor,
  enquiryStaff,
  globalAccess,
  navFields,
  number,
  ordered,
  owner,
  phoneField,
  picture,
  sections,
  seo,
  slug,
  textField,
  tick,
  upload,
} from './fields'
export const Users: CollectionConfig = {
  slug: 'users',
  admin: { hidden: true, useAsTitle: 'email' },
  auth: {
    tokenExpiration: 7200,
    maxLoginAttempts: 5,
    lockTime: 900000,
    cookies: {
      sameSite: 'Lax',
      secure: process.env.NODE_ENV === 'production' && !process.env.LOCAL_PREVIEW,
    },
  },
  access: {
    create: owner,
    read: ({ req }) =>
      req.user ? (req.user.role === 'owner' ? true : { id: { equals: req.user.id } }) : false,
    update: owner,
    delete: owner,
    admin: ({ req }) => !!req.user,
  },
  fields: [
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'editor',
      options: ['owner', 'editor', 'sales'],
      saveToJWT: true,
    },
  ],
  hooks: {
    beforeDelete: [keepOwnerOnDelete],
    beforeChange: [
      keepOwnerOnChange,
      ({ data, operation }) => {
        if (
          (operation === 'create' || data.password) &&
          data.password &&
          String(data.password).length < 12
        )
          throw new Error('Choose a password with at least 12 characters.')
        return data
      },
    ],
  },
}
const pagesBase = content(
  'pages',
  [
    slug,
    textField('eyebrow', 'Section label'),
    textField('accent', 'Italic heading'),
    area('description'),
    ...picture(),
    ...buttons(),
    sections,
    ...seo(),
  ],
  'Website',
  '/{slug}',
)
export const Pages: CollectionConfig = {
  ...pagesBase,
  admin: { ...pagesBase.admin, hidden: true },
}
function toSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
const autoSlug =
  (collection: 'pages' | 'categories' | 'products'): CollectionBeforeValidateHook =>
  async ({ data, originalDoc, req }) => {
    if (!data) return data
    const raw = typeof data.slug === 'string' ? data.slug.trim() : ''
    if (raw) {
      data.slug = toSlug(raw) || raw
      return data
    }
    if (originalDoc?.slug && !('slug' in data)) return data
    const title = typeof data.title === 'string' ? data.title : originalDoc?.title || ''
    const base = toSlug(String(title))
    if (!base) return data
    let candidate = base
    for (let n = 2; n < 50; n++) {
      const existing = await req.payload.find({
        collection,
        req,
        draft: true,
        depth: 0,
        limit: 1,
        where: {
          slug: { equals: candidate },
          ...(originalDoc?.id ? { id: { not_equals: originalDoc.id } } : {}),
        },
      })
      if (!existing.docs.length) break
      candidate = `${base}-${n}`
    }
    data.slug = candidate
    return data
  }
const rowDeleteField: Field = {
  name: 'actions',
  label: 'Actions',
  type: 'ui',
  admin: {
    components: {
      Cell: '/components/CatalogueDelete#RowDeleteCell',
      Field: '/components/ProductImagesField#NoopField',
    },
  },
}
export const Categories = content(
  'categories',
  [
    slug,
    {
      name: 'parent',
      label: 'Parent category (optional)',
      type: 'relationship',
      relationTo: 'categories',
      maxDepth: 1,
    },
    ...picture(true),
    tick('featured', 'Show on homepage'),
    {
      type: 'collapsible',
      label: 'More category details & SEO (optional)',
      admin: { initCollapsed: true },
      fields: [area('description'), ordered, ...seo()],
    },
    rowDeleteField,
  ],
  'Catalogue',
  '/collections/{slug}',
)
function selectedCategoryIDs(data: unknown) {
  if (typeof data !== 'object' || data === null || !('categories' in data)) return []
  if (!Array.isArray(data.categories)) return []
  return data.categories
    .map((category) => (typeof category === 'object' && category !== null ? category.id : category))
    .filter((id): id is string | number => typeof id === 'string' || typeof id === 'number')
}

export const Products = content(
  'products',
  [
    { ...slug, admin: { ...slug.admin, hidden: true } } as Field,
    {
      name: 'categories',
      label: 'Units & subcategories',
      type: 'relationship',
      relationTo: 'categories',
      required: true,
      hasMany: true,
      admin: {
        components: {
          Field: '/components/ProductCategoriesField#ProductCategoriesField',
        },
      },
    },
    ...(() => {
      const [mainImage, ...rest] = picture(true)
      return [
        {
          ...mainImage,
          admin: {
            ...mainImage.admin,
            components: {
              Field: '/components/ProductImagesField#ProductImagesField',
            },
          },
        } as Field,
        ...rest.map((f) => ({ ...f, admin: { ...f.admin, hidden: true } }) as Field),
      ]
    })(),
    {
      name: 'photos',
      label: 'More product images',
      type: 'array',
      labels: { singular: 'Image', plural: 'Images' },
      admin: {
        components: {
          Field: '/components/ProductImagesField#NoopField',
        },
      },
      fields: picture(true),
    },
    {
      type: 'collapsible',
      label: 'Price, material & extra details',
      admin: { initCollapsed: false },
      fields: [
        {
          ...area('description'),
          label: 'Description *',
          validate: (value: unknown, { siblingData }: { siblingData?: Record<string, unknown> }) => {
            if (siblingData?._status === 'draft') return true
            return (
              (typeof value === 'string' && value.trim().length > 0) ||
              'Please enter a product description.'
            )
          },
        } as Field,
        textField('code', 'Product code'),
        number('price', 'Price in INR (leave empty for price enquiries)'),
        textField('material'),
        textField('dimensions', 'Dimensions and units'),
        textField('availability'),
        tick('custom', 'Custom sizes available'),
        ordered,
        {
          name: 'specs',
          type: 'array',
          fields: [textField('label', 'Specification', true), textField('value', 'Value', true)],
        },
      ],
    },
    {
      name: 'subcategories',
      label: 'Subcategories (optional)',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: true,
      admin: {
        hidden: true,
        condition: (_data, siblingData) => selectedCategoryIDs(siblingData).length > 0,
        description: 'Choose a more specific type from the selected categories, if available.',
      },
      filterOptions: ({ siblingData }) => {
        const parents = selectedCategoryIDs(siblingData)
        return parents.length ? { parent: { in: parents } } : false
      },
    },
    tick('featured', 'Featured furniture (show on homepage)'),
    {
      ...tick('heroSlider', 'Show in homepage banner slider (first page)'),
      admin: { hidden: true },
    } as Field,
    {
      name: 'variants',
      label: 'Product variants (different sizes, colours, etc.)',
      type: 'array',
      labels: { singular: 'Variant', plural: 'Variants' },
      admin: {
        description:
          'Add another variant if this product comes in different sizes, colours, or finishes.',
      },
      fields: [
        textField('name', 'Variant (e.g. 3 Seater · Walnut, Queen Size · Teak)', true),
        area('description', 'Size / colour / finish details (optional)'),
        upload('image', 'Variant photo (optional)'),
      ],
    },
    {
      type: 'collapsible',
      label: 'Search & social settings (optional)',
      admin: { initCollapsed: true, hidden: true },
      fields: seo(),
    },
    rowDeleteField,
  ],
  'Catalogue',
  '/products/{slug}',
)
const processesBase = content(
  'manufacturing',
  [area('description'), ...picture(), ordered],
  'Showroom',
  '/manufacturing',
)
export const Processes: CollectionConfig = {
  ...processesBase,
  admin: { ...processesBase.admin, hidden: true },
}
const galleryBase = content(
  'gallery',
  [
    ...(() => {
      const [mainImage, ...rest] = picture()
      return [
        {
          ...mainImage,
          admin: {
            ...mainImage.admin,
            components: {
              Field: '/components/FirstPageSliderToggle#FirstPageImageUpload',
            },
          },
        } as Field,
        ...rest.map((f) => ({ ...f, admin: { ...f.admin, hidden: true } }) as Field),
      ]
    })(),
    {
      ...textField('tags', 'Show in homepage banner slider (first page)'),
      defaultValue: 'hero-slider',
      admin: {
        components: {
          Field: '/components/FirstPageSliderToggle#FirstPageSliderToggle',
        },
      },
    } as Field,
    ordered,
    rowDeleteField,
  ],
  'Catalogue',
  '/',
)
export const Gallery: CollectionConfig = {
  ...galleryBase,
  labels: { singular: 'First page image', plural: 'First page images' },
  admin: {
    ...galleryBase.admin,
    hidden: false,
    useAsTitle: 'title',
    listSearchableFields: ['title'],
    defaultColumns: ['title', 'order', 'actions'],
    components: {
      edit: {
        beforeDocumentControls: ['/components/CatalogueDelete#EditDeleteButton'],
      },
      views: { list: { Component: '/components/CatalogueAdminList#CatalogueAdminList' } },
    },
  },
}
export const Reviews = content('reviews', [
  area('description', 'Approved review'),
  textField('attribution', 'Customer name'),
  tick('consent', 'Permission to publish obtained'),
  ordered,
])
export const Redirects: CollectionConfig = {
  slug: 'redirects',
  admin: { hidden: true, useAsTitle: 'fromPath' },
  access: { create: editor, read: editor, update: editor, delete: editor },
  fields: [
    {
      name: 'fromPath',
      type: 'text',
      unique: true,
      required: true,
      validate: (value: unknown) => contentPathIsSafe(value) || 'Enter a public path.',
    },
    {
      name: 'toPath',
      type: 'text',
      required: true,
      validate: (value: unknown) =>
        value === '/' || contentPathIsSafe(value) || 'Enter a public path.',
    },
    tick('enabled', 'Active', true),
    tick('permanent', 'Permanent redirect', true),
  ],
  hooks: {
    beforeValidate: [
      ({ data, originalDoc }) => {
        const from = data?.fromPath ?? originalDoc?.fromPath
        const to = data?.toPath ?? originalDoc?.toPath
        if (from === to) throw new Error('Source and destination must differ.')
        return data
      },
    ],
  },
}
export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Gallery', plural: 'Gallery' },
  admin: {
    group: 'Showroom',
    useAsTitle: 'alt',
    listSearchableFields: ['alt', 'filename', 'caption'],
    defaultColumns: ['alt', 'caption', 'filename'],
    components: {
      beforeList: ['/components/GalleryBulkUpload#GalleryBulkUpload'],
    },
  },
  access: { create: editor, read: () => true, update: editor, delete: editor },
  upload: {
    staticDir: '.runtime/media',
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
    imageSizes: [
      { name: 'card', width: 750, withoutEnlargement: true },
      { name: 'hero', width: 1920, withoutEnlargement: true },
    ],
    adminThumbnail: 'card',
  },
  hooks: {
    beforeValidate: [
      ({ data, req }) => {
        const size = req.file?.size ?? (typeof data?.filesize === 'number' ? data.filesize : 0)
        if (size > 500 * 1024) {
          throw new APIError('Each image must be 500 KB or smaller.', 400)
        }
        if (!data) return data
        const current = typeof data.alt === 'string' ? data.alt.trim() : ''
        if (!current) {
          const rawName = typeof data.filename === 'string' ? data.filename : ''
          const cleaned = rawName
            .replace(/\.[^.]+$/, '')
            .replace(/[_-]+/g, ' ')
            .trim()
          data.alt = cleaned || 'Showroom photograph'
        }
        return data
      },
    ],
  },
  fields: [
    {
      ...textField('alt', 'Photo label (optional)', false),
      admin: {
        placeholder: 'Auto-filled from file name if left empty',
      },
    } as Field,
    {
      ...area('caption'),
      label: 'Heading *',
      admin: {
        placeholder: 'e.g. Manufacturing, Showroom…',
      },
      validate: (value: unknown, { siblingData }: { siblingData?: Record<string, unknown> }) => {
        if (siblingData?.mediaGroup && siblingData.mediaGroup !== 'Gallery') return true
        return (
          (typeof value === 'string' && value.trim().length > 0) ||
          'Please enter a Gallery heading.'
        )
      },
    } as Field,
    {
      ...choice(
        'mediaGroup',
        [
          'Logo',
          'Favicon',
          'Banner',
          'Product',
          'Category',
          'Workshop',
          'Showroom',
          'Gallery',
          'About',
          'Custom furniture',
          'Bulk orders',
          'Social sharing',
          'Other',
        ],
        'Product',
      ),
      admin: { hidden: true },
    } as Field,
    {
      ...choice(
        'source',
        ['Owner photograph', 'Illustrative photograph', 'Brand artwork'],
        'Owner photograph',
      ),
      admin: { hidden: true },
    } as Field,
  ],
}
export const Attachments: CollectionConfig = {
  slug: 'attachments',
  admin: { hidden: true, useAsTitle: 'filename' },
  access: { read: enquiryStaff, create: () => false, update: () => false, delete: owner },
  upload: {
    staticDir: '.runtime/private',
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    filesRequiredOnCreate: true,
  },
  hooks: {
    beforeValidate: [
      ({ data, req }) => {
        const size = req.file?.size ?? (typeof data?.filesize === 'number' ? data.filesize : 0)
        if (size > 500 * 1024) {
          throw new APIError('Each image must be 500 KB or smaller.', 400)
        }
        return data
      },
    ],
  },
  fields: [],
}
export const Enquiries: CollectionConfig = {
  slug: 'enquiries',
  admin: {
    hidden: true,
    useAsTitle: 'reference',
    defaultColumns: ['reference', 'name', 'kind', 'status', 'createdAt'],
  },
  access: { read: enquiryStaff, create: () => false, update: enquiryStaff, delete: owner },
  fields: [
    { ...textField('reference', 'Reference', true), unique: true, index: true } as Field,
    choice('kind', ['General', 'Custom size', 'Bulk order', 'Product']),
    textField('name', 'Customer name', true),
    phoneField('phone', 'Phone', true),
    textField('email'),
    textField('category'),
    textField('product'),
    textField('organization'),
    textField('location'),
    number('width', 'Width'),
    number('height', 'Height'),
    number('depth', 'Depth'),
    textField('unit'),
    number('quantity', 'Quantity', 1),
    textField('material'),
    textField('colour'),
    textField('budget'),
    textField('date', 'Requested date'),
    area('message'),
    textField('preferred', 'Preferred contact'),
    tick('consent', 'Contact consent'),
    { name: 'attachment', type: 'upload', relationTo: 'attachments' },
    choice('status', ['New', 'Contacted', 'In Progress', 'Completed', 'Closed', 'Archived'], 'New'),
    area('notes', 'Internal notes'),
  ],
}
export const Audit: CollectionConfig = {
  slug: 'audit-logs',
  admin: { hidden: true, useAsTitle: 'action' },
  access: { read: owner, create: () => false, update: () => false, delete: () => false },
  fields: [textField('action'), textField('resource'), textField('record'), textField('actor')],
}
export const Settings: GlobalConfig = {
  slug: 'settings',
  label: 'Business & website settings',
  admin: { group: 'Website' },
  access: globalAccess,
  versions: { drafts: true, max: 20 },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Business',
          fields: [
            textField('name', 'Business name', true),
            textField('tamilName', 'Tamil name'),
            textField('motto'),
            textField('businessType'),
            textField('tamilBusinessType'),
            area('intro', 'Footer introduction'),
            textField('gstin', 'GSTIN'),
            linkDomain(),
          ],
        },
        {
          label: 'Contact & location',
          fields: [
            phoneField('phone', 'Primary phone', true),
            phoneField('secondPhone', 'Secondary phone'),
            phoneField('whatsapp', 'WhatsApp number', true),
            textField('whatsLabel', 'WhatsApp button label'),
            { type: 'email', name: 'email' },
            area('address'),
            area('tamilAddress'),
            textField('area', 'Locality'),
            textField('city'),
            textField('state'),
            textField('postcode'),
            textField('country'),
            {
              name: 'maps',
              type: 'text',
              validate: (v: unknown) =>
                !v ||
                /^https:\/\/(maps\.app\.goo\.gl|(?:www\.)?google\.[a-z.]+)\//i.test(String(v)) ||
                'Use a Google Maps HTTPS link.',
            },
            textField('hours'),
            textField('sunday', 'Sunday hours'),
            ...times,
          ],
        },
      ],
    },
    ...applyNavGuard([
      navFields('nav', 'Main navigation'),
      navFields('bottom', 'Legacy mobile links'),
      navFields('footerNav', 'Footer links'),
      navFields('social', 'Social profiles'),
    ]).map((field) => ({ ...field, admin: { ...field.admin, hidden: true } }) as Field),
    ...[
      ...appearanceFields,
      upload('logo', 'Header logo'),
      upload('footerLogo', 'Footer logo'),
      upload('favicon', 'Favicon'),
      choice('accent', ['walnut', 'maroon', 'forest'], 'walnut'),
      tick('animations', 'Enable decorative motion', true),
      textField('announcement', 'Optional announcement'),
      tick('announcementVisible', 'Show announcement', true),
      ...seo(),
    ].map((field) => ({ ...field, admin: { ...field.admin, hidden: true } }) as Field),
  ],
}
for (const collection of [Products, Categories]) {
  collection.admin = {
    ...collection.admin,
    listSearchableFields:
      collection.slug === 'products'
        ? ['title', 'slug', 'code', 'material', 'description']
        : ['title', 'slug', 'description'],
    defaultColumns:
      collection.slug === 'products'
        ? ['title', 'categories', 'actions']
        : ['title', 'actions', 'parent'],
    components: {
      edit: {
        beforeDocumentControls: ['/components/CatalogueDelete#EditDeleteButton'],
      },
      views: { list: { Component: '/components/CatalogueAdminList#CatalogueAdminList' } },
    },
  }
}
Pages.hooks = {
  beforeValidate: [autoSlug('pages')],
  beforeChange: [keepCoreSlug],
  beforeDelete: [keepCorePage],
}
Categories.hooks = {
  beforeValidate: [autoSlug('categories')],
  beforeChange: [validParent],
  beforeDelete: [keepCategory],
  afterChange: [
    async ({ doc, previousDoc, req }) => {
      if (!previousDoc) return doc
      const current = new Set(collectMediaIds(doc).map(String))
      const removed = collectMediaIds(previousDoc).filter((id) => !current.has(String(id)))
      if (removed.length) await cleanupUnusedMedia(removed, req)
      return doc
    },
  ],
  afterDelete: [
    async ({ doc, req }) => {
      const removed = collectMediaIds(doc)
      if (removed.length) await cleanupUnusedMedia(removed, req)
    },
  ],
}
Processes.hooks = {
  afterChange: [
    async ({ doc, previousDoc, req }) => {
      if (!previousDoc) return doc
      const current = new Set(collectMediaIds(doc).map(String))
      const removed = collectMediaIds(previousDoc).filter((id) => !current.has(String(id)))
      if (removed.length) await cleanupUnusedMedia(removed, req)
      return doc
    },
  ],
  afterDelete: [
    async ({ doc, req }) => {
      const removed = collectMediaIds(doc)
      if (removed.length) await cleanupUnusedMedia(removed, req)
    },
  ],
}
Gallery.hooks = {
  afterChange: [
    async ({ doc, previousDoc, req }) => {
      if (!previousDoc) return doc
      const current = new Set(collectMediaIds(doc).map(String))
      const removed = collectMediaIds(previousDoc).filter((id) => !current.has(String(id)))
      if (removed.length) await cleanupUnusedMedia(removed, req)
      return doc
    },
  ],
  afterDelete: [
    async ({ doc, req }) => {
      const removed = collectMediaIds(doc)
      if (removed.length) await cleanupUnusedMedia(removed, req)
    },
  ],
}
Products.hooks = {
  beforeValidate: [
    autoSlug('products'),
    async ({ data, originalDoc, req }) => {
      const rawCategories = data?.categories ?? originalDoc?.categories
      if (Array.isArray(rawCategories)) {
        const ids = rawCategories
          .map((c) => (typeof c === 'object' && c !== null && 'id' in c ? c.id : c))
          .filter((id): id is string | number => typeof id === 'string' || typeof id === 'number')
        if (!ids.length) {
          throw new APIError('Please select a Unit and at least one subcategory.', 400)
        }
        const { docs } = await req.payload.find({
          collection: 'categories',
          where: { id: { in: ids } },
          depth: 0,
          limit: 100,
          req,
        })
        const subs = docs.filter((d) => d.parent != null)
        if (!subs.length) {
          const { totalDocs: childCount } = await req.payload.count({
            collection: 'categories',
            where: { parent: { in: ids } },
            req,
          })
          if (childCount > 0) {
            throw new APIError(
              'Please select at least one subcategory for the chosen Unit.',
              400,
            )
          }
        }
        if (data && 'categories' in data) {
          const merged = new Set<string | number>(ids)
          for (const sub of subs) {
            const parentId =
              typeof sub.parent === 'object' && sub.parent !== null && 'id' in sub.parent
                ? sub.parent.id
                : sub.parent
            if (typeof parentId === 'string' || typeof parentId === 'number') {
              merged.add(parentId)
            }
          }
          data.categories = Array.from(merged)
        }
        const unitIds = new Set<string | number>()
        for (const doc of docs) {
          if (doc.parent == null) {
            unitIds.add(doc.id)
          } else {
            const parentId =
              typeof doc.parent === 'object' && doc.parent !== null && 'id' in doc.parent
                ? doc.parent.id
                : doc.parent
            if (typeof parentId === 'string' || typeof parentId === 'number') {
              unitIds.add(parentId)
            }
          }
        }
        for (const unitId of unitIds) {
          const { totalDocs: unitCount } = await req.payload.count({
            collection: 'products',
            where: {
              categories: { in: [unitId] },
              ...(originalDoc?.id ? { id: { not_equals: originalDoc.id } } : {}),
            },
            req,
          })
          if (unitCount >= 12) {
            throw new APIError(
              'Maximum 12 products are allowed per Unit. Delete an existing product in this Unit before adding another.',
              400,
            )
          }
        }
        for (const sub of subs) {
          const { totalDocs: subCount } = await req.payload.count({
            collection: 'products',
            where: {
              categories: { in: [sub.id] },
              ...(originalDoc?.id ? { id: { not_equals: originalDoc.id } } : {}),
            },
            req,
          })
          if (subCount >= 5) {
            throw new APIError(
              `Maximum 5 products are allowed per subcategory (${String(sub.title || 'selected subcategory')}). Delete an existing product in this subcategory before adding another.`,
              400,
            )
          }
        }
      }
      if (!data?.featured) return data
      const { totalDocs } = await req.payload.count({
        collection: 'products',
        where: {
          featured: { equals: true },
          ...(originalDoc?.id ? { id: { not_equals: originalDoc.id } } : {}),
        },
        req,
      })
      if (totalDocs >= 8) {
        throw new APIError(
          'Maximum 8 products can be marked as Featured furniture on the homepage. Uncheck another featured product first.',
          400,
        )
      }
      return data
    },
  ],
  afterChange: [
    async ({ doc, previousDoc, req }) => {
      if (!previousDoc) return doc
      const current = new Set(collectMediaIds(doc).map(String))
      const removed = collectMediaIds(previousDoc).filter((id) => !current.has(String(id)))
      if (removed.length) await cleanupUnusedMedia(removed, req)
      return doc
    },
  ],
  afterDelete: [
    async ({ doc, req }) => {
      const removed = collectMediaIds(doc)
      if (removed.length) await cleanupUnusedMedia(removed, req)
    },
  ],
}
Media.hooks = { ...Media.hooks, beforeDelete: [keepMedia] }
Enquiries.endpoints = [
  {
    path: '/export-csv',
    method: 'get',
    handler: async (req) => {
      if (!req.user || !enquiryStaff({ req })) return new Response(null, { status: 403 })
      const columns = [
        'reference',
        'kind',
        'name',
        'phone',
        'email',
        'organization',
        'location',
        'quantity',
        'status',
        'message',
        'createdAt',
      ]
      const lines = [columns.map(csvCell).join(',')]
      let page = 1
      for (;;) {
        const result = await req.payload.find({
          collection: 'enquiries',
          req,
          user: req.user,
          overrideAccess: false,
          sort: 'id',
          page,
          limit: 100,
          depth: 0,
        })
        for (const row of result.docs) lines.push(columns.map((c) => csvCell(row[c])).join(','))
        if (!result.hasNextPage) break
        page++
      }
      return new Response('\uFEFF' + lines.join('\r\n'), {
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': 'attachment; filename="showroom-enquiries.csv"',
          'Cache-Control': 'private, no-store',
        },
      })
    },
  },
]
function linkDomain(): Field {
  return {
    name: 'domain',
    label: 'Confirmed public website URL',
    type: 'text',
    validate: (v: unknown) =>
      !v || /^https:\/\/[a-z\d.-]+\/?$/i.test(String(v)) || 'Enter an HTTPS origin.',
  }
}
