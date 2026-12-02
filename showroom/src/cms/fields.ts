import type { Field, ArrayField, CollectionConfig, Access, GlobalConfig, PayloadRequest } from 'payload'
import {
  contentPathIsSafe,
  imageFiles,
  layouts,
  linkIsSafe,
  slugIsSafe,
  phoneIsSafe,
} from '../lib/design'
export const textField = (name: string, label?: string, required = false): Field => ({
  type: 'text',
  name,
  label,
  required,
  maxLength: 500,
})
export const area = (name: string, label?: string): Field => ({
  type: 'textarea',
  name,
  label,
  maxLength: 8000,
})
export const choice = (name: string, options: readonly string[], initial?: string): Field => ({
  name,
  type: 'select',
  options: [...options],
  defaultValue: initial,
})
export const tick = (name: string, label: string, defaultValue = false): Field => ({
  name,
  label,
  type: 'checkbox',
  defaultValue,
})
export const link = (name: string, label: string): Field => ({
  type: 'text',
  name,
  label,
  validate: (v: unknown) =>
    linkIsSafe(v) || 'Use a site path, HTTPS link, @phone, @maps, @enquiry or @whatsapp.',
})
export const number = (name: string, label: string, min = 0): Field => ({
  name,
  label,
  type: 'number',
  min,
})
export const phoneField = (name: string, label: string, required = false): Field => ({
  name,
  label,
  type: 'text',
  required,
  validate: (v: unknown) =>
    (!v && !required) ||
    phoneIsSafe(v) ||
    'Enter the full telephone number including country code.',
})
export const slug: Field = {
  name: 'slug',
  label: 'Web address (auto-filled from name)',
  type: 'text',
  required: true,
  unique: true,
  index: true,
  admin: {
    placeholder: 'Leave empty to auto-generate from name',
    description: 'Optional — generated automatically from the name when left empty.',
  },
  validate: (v: unknown) => slugIsSafe(v) || 'Use a unique lowercase web address with hyphens.',
}
export const upload = (name: string, label: string): Field => ({
  name,
  label,
  type: 'upload',
  relationTo: 'media',
})
export const picture = (simple = false): Field[] => [
  upload('image', 'Photograph'),
  ...(simple
    ? [
        { ...choice('sample', imageFiles), admin: { hidden: true } } as Field,
        { ...textField('caption', 'Photograph caption'), admin: { hidden: true } } as Field,
      ]
    : [choice('sample', imageFiles), textField('caption', 'Photograph caption')]),
]
export const buttons = (): Field[] => [
  textField('button', 'Primary button label'),
  link('link', 'Primary destination'),
  textField('secondaryButton', 'Second button label'),
  link('secondaryLink', 'Second destination'),
]
export const seo = (): Field[] => [
  textField('seoTitle', 'Search result title'),
  area('seoDescription', 'Search result description'),
  upload('socialImage', 'Social sharing photograph'),
  {
    name: 'canonicalPath',
    type: 'text',
    label: 'Canonical path',
    validate: (value: unknown) =>
      !value ||
      value === '/' ||
      contentPathIsSafe(value) ||
      'Enter a public path such as /collections/bedroom.',
  },
  tick('noIndex', 'Exclude from search engines'),
]
export const ordered: Field = {
  type: 'number',
  name: 'order',
  defaultValue: 100,
  index: true,
  min: 0,
}
export const items: Field = {
  type: 'array',
  name: 'items',
  labels: { singular: 'Item', plural: 'Items' },
  fields: [
    textField('title', 'Label', true),
    area('description'),
    choice('icon', [
      'sofa',
      'ruler',
      'truck',
      'hammer',
      'store',
      'tree',
      'chair',
      'bed',
      'table',
      'arrow',
    ]),
    ...picture(),
    link('link', 'Destination'),
    textField('button', 'Button label'),
  ],
}
export const sections: Field = {
  name: 'sections',
  type: 'array',
  labels: { singular: 'Section', plural: 'Sections' },
  admin: {
    description:
      'Drag sections to change their order. Use the visibility switch to hide a section.',
  },
  fields: [
    choice('type', layouts, 'split'),
    { name: 'startsAt', type: 'date' },
    { name: 'endsAt', type: 'date' },
    choice('device', ['all', 'desktop', 'mobile'], 'all'),
    tick('enabled', 'Show this section', true),
    textField('title', 'Heading'),
    textField('accent', 'Italic heading line'),
    textField('eyebrow', 'Small heading'),
    area('description'),
    ...picture(),
    upload('mobileImage', 'Mobile photograph'),
    ...buttons(),
    choice('variant', ['standard', 'reverse', 'center'], 'standard'),
    choice('background', ['ivory', 'sand', 'espresso'], 'ivory'),
    { name: 'selectedCategories', type: 'relationship', relationTo: 'categories', hasMany: true },
    { name: 'selectedProducts', type: 'relationship', relationTo: 'products', hasMany: true },
    items,
    { name: 'richText', type: 'richText' },
  ],
}
export const role = (req: PayloadRequest) => (req.user as { role?: string } | null)?.role
export const owner: Access = ({ req }) => role(req) === 'owner'
export const editor: Access = ({ req }) => ['owner', 'editor'].includes(role(req) || '')
export const staff: Access = ({ req }) => !!req.user
export const enquiryStaff: Access = ({ req }) => ['owner', 'sales'].includes(role(req) || '')
export const published: Access = ({ req }) =>
  req.user ? true : { _status: { equals: 'published' } }
export const editorialAccess = {
  create: editor,
  read: published,
  update: editor,
  delete: editor,
  readVersions: editor,
}
export const globalAccess: GlobalConfig['access'] = {
  read: ({ req }) => !!req.user,
  update: owner,
  readVersions: owner,
}
export const versions = { drafts: true, maxPerDoc: 20 }
export function content(
  slugName: string,
  fields: Field[],
  group = 'Showroom',
  preview?: string,
): CollectionConfig {
  return {
    slug: slugName,
    admin: {
      group,
      useAsTitle: 'title',
      defaultColumns: ['title', '_status', 'updatedAt'],
      ...(preview
        ? {
            preview: (doc) =>
              '/preview?path=' +
              encodeURIComponent(
                preview.replace('{slug}', String(doc.slug) === 'home' ? '' : String(doc.slug)),
              ),
          }
        : {}),
    },
    access: editorialAccess,
    versions,
    fields: [textField('title', 'Name', true), ...fields],
  }
}
export const navFields = (name: string, label: string): ArrayField => ({
  name,
  label,
  type: 'array',
  fields: [
    textField('label', 'Label', true),
    { ...link('href', 'Destination'), required: true } as Field,
    tick('visible', 'Visible', true),
    {
      name: 'children',
      type: 'array',
      fields: [textField('label', 'Link label', true), link('href', 'Destination')],
    },
  ],
})
