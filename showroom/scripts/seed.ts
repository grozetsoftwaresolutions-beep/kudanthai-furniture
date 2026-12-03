import { getPayload } from 'payload'
import { randomBytes } from 'node:crypto'
import { writeFile } from 'node:fs/promises'
import { prepareLocalSchema } from './local-schema'
import { enquiryPrivacy } from '../src/lib/enquiry'
if (!prepareLocalSchema()) process.env.PAYLOAD_SCHEMA_SYNC = '1'
const { default: config } = await import('../src/payload.config')
import type { Section } from '../src/lib/design'
const p = await getPayload({ config })
const demo = !process.env.DATABASE_URL
const nav = [
  ['Home', '/'],
  ['Collections', '/collections'],
  ['Manufacturing', '/manufacturing'],
  ['Custom Furniture', '/custom-furniture'],
  ['Bulk Orders', '/bulk-orders'],
  ['About Us', '/about'],
  ['Contact', '/contact'],
].map(([label, href]) => ({ label, href, visible: true }))
const seedSettings = {
  name: 'Kudanthai Furniture',
  tamilName: 'குடந்தை பர்னிச்சர்',
  motto: 'இறைவனின் திருப்பெயரால்',
  businessType: 'Manufacturers & retail sellers',
  tamilBusinessType: 'உற்பத்தியாளர் & விற்பனையாளர்',
  intro:
    'Furniture and sofa makers in Darasuram, Kumbakonam. Explore our collections or talk to us about furniture made for your space.',
  gstin: '33ETMPD3128K2ZN',
  phone: '+91 97904 90410',
  whatsapp: '+91 97904 90410',
  whatsLabel: 'WhatsApp us',
  address: '222/816, Patteeswaram Road, Darasuram, Kumbakonam – 612702, Tamil Nadu, India.',
  tamilAddress: '222/816, பட்டீஸ்வரம் ரோடு, தாராசுரம், கும்பகோணம் – 612702.',
  area: 'Darasuram',
  city: 'Kumbakonam',
  state: 'Tamil Nadu',
  postcode: '612702',
  country: 'IN',
  maps: 'https://maps.app.goo.gl/2KYzgeZi6myuKx589',
  hours: 'Mon – Sat, 9 AM – 9 PM',
  sunday: 'Sunday by enquiry',
  nav,
  footerNav: [
    ...nav.filter((x) => x.href !== '/'),
    { label: 'Privacy policy', href: '/privacy-policy' },
    { label: 'Terms & conditions', href: '/terms-and-conditions' },
  ],
  bottom: [
    ['Home', '/'],
    ['Collections', '/collections'],
    ['Manufacturing', '/manufacturing'],
    ['Call', '@phone'],
    ['WhatsApp', '@whatsapp'],
  ].map(([label, href]) => ({ label, href, visible: true })),
  accent: 'walnut',
  animations: true,
  seoTitle: 'Kudanthai Furniture | Furniture & Sofa Makers in Kumbakonam',
  seoDescription:
    'Explore furniture collections, custom sizes and bulk enquiries from Kudanthai Furniture in Darasuram, Kumbakonam.',
  _status: 'published',
}
async function one(collection: string, key: string, id: string, data: Record<string, unknown>) {
  const old = await p.find({ collection, where: { [key]: { equals: id } }, limit: 1, depth: 0 })
  return old.docs[0] || p.create({ collection, data: { ...data, [key]: id, _status: 'published' } })
}
async function ensureSample(collection: string, slug: string, sample: string) {
  const found = await p.find({ collection, where: { slug: { equals: slug } }, limit: 1, depth: 0 })
  const doc = found.docs[0] as Record<string, unknown> | undefined
  if (doc && !doc.image && !doc.sample) {
    await p.update({ collection, id: doc.id as string | number, data: { sample } })
  }
}
const roomData = [
  ['Living Room', 'living-room', 'living'],
  ['Bedroom', 'bedroom', 'bedroom'],
  ['Dining Room', 'dining-room', 'dining'],
  ['Office & Seating', 'office-seating', 'office'],
  ['Sofas', 'sofas', 'hero'],
  ['Wardrobes', 'wardrobes', 'wardrobe'],
  ['Wooden Furniture', 'wooden-furniture', 'dining'],
  ['Dressing Tables', 'dressing-tables', 'dressing'],
]
const section = (type: Section['type'], fields: Record<string, unknown> = {}) => ({
  type,
  enabled: true,
  ...fields,
})
const direction = (heading: string, description: string, button: string, link: string) => ({
  title: heading,
  description,
  button,
  link,
})
try {
  if (!(await p.findGlobal({ slug: 'settings' })).name)
    await p.updateGlobal({ slug: 'settings', data: seedSettings })
  if (demo && !(await p.count({ collection: 'users' })).totalDocs) {
    const password = randomBytes(24).toString('base64url')
    await writeFile(
      '.runtime/owner-access.txt',
      'Local showroom access\nEmail: owner@showroom.local\nPassword: ' + password + '\n',
      { flag: 'wx', mode: 0o600 },
    )
    await p.create({
      collection: 'users',
      data: { email: 'owner@showroom.local', password, role: 'owner' },
    })
  }
  const cats: { id: string | number; title: string }[] = []
  for (const [i, [title, slug, sample]] of roomData.entries()) {
    cats.push(
      (await one('categories', 'slug', slug, {
        title,
        sample,
        order: i + 1,
        featured: true,
      })) as { id: string | number; title: string },
    )
    await ensureSample('categories', slug, sample)
  }
  const sofaCategory = cats[4]
  for (const [order, title, slug, sample] of [
    [1, 'Wooden Sofa', 'wooden-sofa', 'hero'],
    [2, 'Upholstered Sofa', 'upholstered-sofa', 'living'],
  ] as const) {
    await one('categories', 'slug', slug, {
      title,
      parent: sofaCategory.id,
      order,
      sample,
    })
    await ensureSample('categories', slug, sample)
  }
  if (!(await p.count({ collection: 'products' })).totalDocs) {
    const pieces = [
      ['Wooden Frame Sofa', 'wooden-frame-sofa', 'hero', [0, 4, 6]],
      ['Upholstered Sofa', 'upholstered-sofa', 'living', [0, 4]],
      ['Wooden Cot', 'wooden-cot', 'bedroom', [1, 6]],
      ['Dining Table Set', 'dining-table-set', 'dining', [2, 6]],
      ['Office Desk', 'office-desk', 'office', [3]],
      ['Wooden Wardrobe', 'wooden-wardrobe', 'wardrobe', [1, 5]],
      ['Dressing Table', 'dressing-table', 'dressing', [1, 7]],
    ] as const
    for (const [i, [title, slug, sample, ids]] of pieces.entries()) {
      await one('products', 'slug', slug, {
        title,
        sample,
        caption: 'Illustrative collection photograph',
        categories: ids.map((n) => cats[n].id),
        order: i + 1,
        featured: true,
        description:
          'An illustrative design from the ' +
          cats[ids[0]].title.toLowerCase() +
          ' collection. Contact the showroom to discuss available pieces, dimensions and finishes.',
      })
    }
  }
  for (const [i, title] of [
    'Material preparation',
    'Cutting & frame construction',
    'Sofa manufacturing',
    'Assembly & finishing',
    'Completed furniture',
  ].entries()) {
    const sample = `stage-${i + 1}`
    const doc = (await one('manufacturing', 'title', title, {
      order: i + 1,
      sample,
      description:
        'Workshop photographs and details for this stage will be added after owner confirmation.',
    })) as Record<string, unknown> | undefined
    if (doc && !doc.image && !doc.sample) {
      await p.update({ collection: 'manufacturing', id: doc.id as string | number, data: { sample } })
    }
  }
  const rooms = section('rooms', {
    eyebrow: 'THE ROOM EDIT',
    title: 'Shop by room',
    description: 'Find the right pieces for every corner of your home.',
    button: 'View all collections',
    link: '/collections',
    selectedCategories: cats.slice(0, 4).map((c) => c.id),
  })
  const hero = section('hero', {
    eyebrow: 'FURNITURE MAKERS IN KUMBAKONAM',
    title: 'Rooted in craft.',
    accent: 'Made for living.',
    description: 'Thoughtfully crafted furniture and sofas for the spaces you call your own.',
    sample: 'hero',
    caption: 'The living room collection',
    button: 'Explore collections',
    link: '/collections',
    secondaryButton: 'Our manufacturing',
    secondaryLink: '/manufacturing',
    items: [
      { title: 'The bedroom collection', sample: 'bedroom', link: '/collections/bedroom' },
      { title: 'The dining collection', sample: 'dining', link: '/collections/dining-room' },
    ],
  })
  const highlights = section('highlights', {
    items: [
      ['hammer', 'Furniture makers'],
      ['ruler', 'Custom sizes'],
      ['store', 'Retail showroom'],
    ].map(([icon, title]) => ({ icon, title })),
  })
  const visit = section('location', {
    eyebrow: 'VISIT US',
    title: 'Our Darasuram showroom',
    button: 'Get directions',
    link: '@maps',
  })
  const home = [
    hero,
    highlights,
    rooms,
    section('featured', {
      eyebrow: 'FROM THE CATALOGUE',
      title: 'Featured furniture',
      button: 'Browse catalogue',
      link: '/collections',
    }),
    section('split', {
      eyebrow: 'OUR MANUFACTURING',
      ...direction(
        'From our workshop to your home',
        'Explore our furniture and sofa manufacturing capabilities in Darasuram.',
        'Explore manufacturing',
        '/manufacturing',
      ),
      background: 'sand',
    }),
    section('collections', {
      eyebrow: 'EXPLORE THE RANGE',
      title: 'Furniture collections',
      selectedCategories: cats.slice(4).map((c) => c.id),
    }),
    section('split', {
      ...direction(
        'Furniture that fits your space',
        'Share your measurements and preferences with our team for a custom-size enquiry.',
        'Request custom furniture',
        '/custom-furniture',
      ),
      sample: 'office',
      variant: 'reverse',
    }),
    section('features', {
      title: 'Why choose Kudanthai?',
      items: [
        {
          title: 'Manufacturing and retail',
          description: 'Discuss furniture and sofa requirements directly with our team.',
        },
        {
          title: 'Room to customize',
          description: 'Ask about dimensions and finishes for your available space.',
        },
        {
          title: 'Direct contact',
          description: 'Reach the showroom by phone, WhatsApp or an online enquiry.',
        },
      ],
    }),
    section('cta', {
      ...direction(
        'Furnishing a larger space?',
        'Discuss quantities, dimensions and delivery arrangements for your project.',
        'Request a bulk quote',
        '/bulk-orders',
      ),
      background: 'espresso',
    }),
    section('reviews', { title: 'Customer reviews', enabled: false }),
    visit,
  ]
  const pages = [
    { slug: 'home', title: 'Home', sections: home },
    {
      slug: 'collections',
      eyebrow: 'OUR COLLECTIONS',
      title: 'Furniture for every room',
      description: 'Browse the catalogue and enquire directly about the pieces you like.',
    },
    {
      slug: 'manufacturing',
      eyebrow: 'OUR WORKSHOP',
      title: 'The craft behind every creation',
      description:
        'Explore furniture and sofa manufacturing with Kudanthai Furniture in Darasuram.',
      sections: [
        section('process', { title: 'Inside the workshop' }),
        section('cta', {
          ...direction(
            'Discuss a manufacturing requirement',
            'Tell us about your size, material and quantity requirements.',
            'Start an enquiry',
            '/enquiry',
          ),
        }),
      ],
    },
    {
      slug: 'custom-furniture',
      eyebrow: 'MADE FOR YOUR SPACE',
      title: 'Furniture that fits your space',
      description:
        'Choose a furniture type, share your measurements and tell us what you have in mind. We will discuss feasibility, pricing and delivery with you.',
    },
    {
      slug: 'bulk-orders',
      eyebrow: 'FOR LARGER SPACES',
      title: 'Bulk furniture enquiries',
      description:
        'Tell us about the furniture, quantities and delivery location for your office, institution or residential project.',
    },
    {
      slug: 'about',
      eyebrow: 'KUDANTHAI FURNITURE',
      title: 'Furniture makers in Darasuram',
      description:
        'We manufacture furniture and sofas and sell furniture for homes and offices from our Kumbakonam showroom.',
      sections: [
        section('split', {
          ...direction(
            'Manufacturers, makers and sellers',
            'Our showroom brings together bedroom, dining, living room and office furniture. Speak with us about custom sizes, sofa manufacturing and bulk orders.',
            'Meet our workshop',
            '/manufacturing',
          ),
          sample: 'living',
        }),
        visit,
      ],
    },
    {
      slug: 'contact',
      eyebrow: 'GET IN TOUCH',
      title: 'Visit the showroom',
      description: 'Talk furniture with us in Darasuram, or send a message before your visit.',
    },
    {
      slug: 'enquiry',
      eyebrow: 'CONTACT THE TEAM',
      title: 'Make an enquiry',
      description:
        'Tell us which furniture you are looking for and how you would like us to contact you.',
    },
    {
      slug: 'privacy-policy',
      eyebrow: 'CUSTOMER INFORMATION',
      title: 'Privacy policy',
      description: enquiryPrivacy,
      sections: [
        section('cta', {
          title: 'Questions about your information?',
          description:
            'Contact the showroom to ask about access, correction or deletion of your enquiry details.',
          button: 'Contact the showroom',
          link: '/contact',
        }),
      ],
    },
    {
      slug: 'terms-and-conditions',
      eyebrow: 'CUSTOMER INFORMATION',
      title: 'Terms and conditions',
      description:
        'The catalogue supports product enquiries. The showroom confirms price, availability, dimensions, customization and delivery arrangements directly before an order is agreed. Illustrative photographs are identified in the catalogue.',
    },
  ]
  for (const page of pages) await one('pages', 'slug', page.slug, page)
  for (const [slug, defaults] of [
    ['home', { hero: 'hero', split: 'office' }],
    ['about', { split: 'living' }],
  ] as const) {
    const found = await p.find({ collection: 'pages', where: { slug: { equals: slug } }, limit: 1, depth: 0 })
    const doc = found.docs[0] as { id: string | number; sections?: Record<string, unknown>[] } | undefined
    if (doc?.sections?.length) {
      let changed = false
      const updated = doc.sections.map((sec) => {
        const type = sec.type as keyof typeof defaults
        if (type in defaults && !sec.image && !sec.sample) {
          changed = true
          return {
            ...sec,
            sample: defaults[type],
            ...(type === 'hero' && (!Array.isArray(sec.items) || !sec.items.length)
              ? { items: (hero as Record<string, unknown>).items }
              : {}),
          }
        }
        return sec
      })
      if (changed) {
        await p.update({ collection: 'pages', id: doc.id, data: { sections: updated } })
      }
    }
  }
  console.log(
    'Showroom seed complete. Existing content was preserved.' +
      (demo ? ' Local owner credentials are in .runtime/owner-access.txt.' : ''),
  )
} finally {
  await p.destroy()
}
