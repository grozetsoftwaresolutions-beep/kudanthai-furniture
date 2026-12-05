export const layouts = [
  'hero',
  'highlights',
  'collections',
  'rooms',
  'featured',
  'split',
  'process',
  'gallery',
  'features',
  'reviews',
  'location',
  'cta',
  'richText',
  'faq',
  'carousel',
  'brands',
  'divider',
] as const
export type Layout = (typeof layouts)[number]
export const imageFiles = [
  'hero',
  'living',
  'bedroom',
  'dining',
  'office',
  'wardrobe',
  'dressing',
  'stage-1',
  'stage-2',
  'stage-3',
  'stage-4',
  'stage-5',
  'workshop-1',
  'workshop-2',
] as const
export const linkIsSafe = (value: unknown) =>
  !value ||
  (typeof value === 'string' &&
    (/^\/(?!\/)[a-zA-Z0-9/_?&=%#.-]*$/.test(value) ||
      /^https:\/\/[^\s\\]+$/i.test(value) ||
      ['@phone', '@whatsapp', '@maps', '@enquiry'].includes(value)))
export const slugIsSafe = (value: unknown) =>
  typeof value === 'string' &&
  /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) &&
  !['admin', 'api', 'products', 'preview', 'assets', 'images', '_next'].includes(value)
export const contentPathIsSafe = (value: unknown): value is string =>
  typeof value === 'string' &&
  /^\/[a-z0-9]+(?:[/-][a-z0-9]+)*$/.test(value) &&
  !/^\/(admin|api|preview|images|assets)(\/|$)/.test(value)
export const phoneIsSafe = (value: unknown) =>
  typeof value === 'string' &&
  /^\+?[\d\s()-]{7,24}$/.test(value) &&
  /^\d{7,15}$/.test(value.replace(/\D/g, ''))
export const groupNames = ['General', 'Custom size', 'Bulk order', 'Product'] as const
export type Entry = {
  id: string | number
  slug: string
  title: string
  eyebrow?: string
  accent?: string
  description?: string
  caption?: string
  image?: Photo
  mobileImage?: Photo
  sample?: string
  link?: string
  button?: string
  secondaryButton?: string
  secondaryLink?: string
  categoryLabel?: string
  code?: string
  material?: string
  dimensions?: string
  availability?: string
  price?: number
  custom?: boolean
  featured?: boolean
  heroSlider?: boolean
  order?: number
  categories?: Entry[]
  subcategories?: Entry[]
  parent?: Entry
  photos?: Asset[]
  specs?: { label: string; value: string }[]
  variants?: { name: string; description?: string; image?: Photo }[]
  seoTitle?: string
  seoDescription?: string
  canonicalPath?: string
  noIndex?: boolean
  socialImage?: Photo
  sections?: Section[]
  richText?: unknown
  tags?: string
  attribution?: string
  body?: string
  _status?: string
}
export type Photo = {
  id: string | number
  url?: string
  alt?: string
  sizes?: Record<string, { url?: string }>
}
export type Asset = {
  image?: Photo
  sample?: string
  caption?: string
  title?: string
  link?: string
}
export type Item = Asset & { description?: string; icon?: string; button?: string }
export type Section = Omit<Entry, 'id' | 'slug' | 'sections'> & {
  id?: string
  type: Layout
  enabled: boolean
  items?: Item[]
  variant?: string
  source?: string
  startsAt?: string
  endsAt?: string
  device?: string
  background?: string
  selectedCategories?: Entry[]
  selectedProducts?: Entry[]
}
export type Nav = {
  label: string
  href: string
  visible?: boolean
  children?: { label: string; href: string }[]
}
export type Settings = {
  name: string
  tamilName: string
  motto: string
  businessType: string
  tamilBusinessType: string
  intro: string
  phone: string
  secondPhone?: string
  whatsapp: string
  email?: string
  address: string
  tamilAddress: string
  area: string
  city: string
  state: string
  postcode: string
  country: string
  maps: string
  hours: string
  sunday: string
  gstin: string
  domain?: string
  logo?: Photo
  footerLogo?: Photo
  favicon?: Photo
  nav: Nav[]
  footerNav: Nav[]
  bottom: Nav[]
  social?: Nav[]
  announcement?: string
  announcementVisible?: boolean
  backgroundTone?: string
  secondaryTone?: string
  highlightTone?: string
  fontPreset?: string
  headerPreset?: string
  footerPreset?: string
  cardPreset?: string
  buttonPreset?: string
  radiusPreset?: string
  dailyHours?: { day: string; opens?: string; closes?: string; closed?: boolean; note?: string }[]
  showroomPhoto?: Photo
  mapEmbed?: string
  locationNote?: string
  latitude?: number
  longitude?: number
  accent: string
  animations: boolean
  whatsLabel: string
  seoTitle?: string
  seoDescription?: string
  socialImage?: Photo
}
export function photo(asset?: Asset, size = 'card') {
  const file = asset?.image
  return (
    file?.sizes?.[size]?.url ||
    file?.url ||
    (imageFiles.includes(asset?.sample as (typeof imageFiles)[number])
      ? '/images/' + asset?.sample + '.webp'
      : '')
  )
}
export function destination(link: string | undefined, s: Settings, message?: string) {
  if (link === '@phone') return 'tel:+' + s.phone.replace(/\D/g, '')
  if (link === '@whatsapp') {
    const text =
      message ||
      `Hello ${s.name || 'Kudanthai Furniture'}, I would like to enquire about your furniture.`
    return 'https://wa.me/' + s.whatsapp.replace(/\D/g, '') + '?text=' + encodeURIComponent(text)
  }
  if (link === '@maps') return s.maps
  if (link === '@enquiry') return '/enquiry'
  return link && linkIsSafe(link) ? link : '/'
}
export const sortEntries = (a: Entry, b: Entry) =>
  (a.order ?? 100) - (b.order ?? 100) || a.title.localeCompare(b.title)
