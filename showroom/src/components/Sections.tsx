import {
  ArrowRight,
  ArrowUpRight,
  Armchair,
  BedDouble,
  Hammer,
  MapPin,
  Phone,
  Ruler,
  Sofa,
  Store,
  Truck,
  Trees,
  Table2,
  Clock3,
} from 'lucide-react'
import { RichText, type JSXConvertersFunction } from '@payloadcms/richtext-lexical/react'
import { contentPathIsSafe, linkIsSafe, slugIsSafe } from '@/lib/design'
import { entries } from '@/lib/data'
import {
  destination,
  photo,
  type Entry,
  type Section,
  type Settings,
  type Asset,
} from '@/lib/design'
import { Hero } from './Hero'
import { Pictures } from './Pictures'
import { CardCarousel } from './CardCarousel'
import type { ComponentProps } from 'react'
type Props = { b: Section; s: Settings }
const icons = {
  sofa: Sofa,
  bed: BedDouble,
  chair: Armchair,
  table: Table2,
  hammer: Hammer,
  truck: Truck,
  store: Store,
  tree: Trees,
  ruler: Ruler,
  arrow: ArrowRight,
}
export function Heading({ b, s }: { b: Section; s: Settings }) {
  return (
    <div className="section-heading">
      <div>
        {b.eyebrow && (
          <div className="kicker">
            <i />
            {b.eyebrow}
          </div>
        )}
        <h2>
          {b.title}
          {b.accent && <em>{b.accent}</em>}
        </h2>
        {b.description && <p>{b.description}</p>}
      </div>
      {b.button && (
        <a className="underlink" href={destination(b.link, s)}>
          {b.button}
          <ArrowRight size={15} />
        </a>
      )}
    </div>
  )
}
export function Card({ item }: { item: Entry }) {
  return (
    <article className="piece">
      <a href={'/products/' + item.slug}>
        {photo(item) && (
          <div className="card-photo">
            <img
              loading="lazy"
              decoding="async"
              src={photo(item)}
              alt={item.image?.alt || item.title}
            />
          </div>
        )}
        <span className="item-category">
          {item.categories
            ?.map((c) => c.title)
            .filter(Boolean)
            .slice(0, 1)
            .join('')}
        </span>
        <div className="row-between">
          <h3>{item.title}</h3>
          <ArrowUpRight size={17} />
        </div>
        <p>
          {item.price != null ? '₹' + item.price.toLocaleString('en-IN') : 'Enquire for price'}
          {item.custom ? ' · Custom sizes' : ''}
        </p>
      </a>
    </article>
  )
}
async function Categories({ b, s }: Props) {
  const allFeatured = (await entries('categories')).filter((c) => c.featured)
  const selected = b.selectedCategories?.filter((c) => !!c?.slug) || []
  const cats = selected.length ? selected : allFeatured.filter((c) => !c.parent)
  const slides = cats.map((category) => ({
    id: category.id,
    card: <CategoryCard category={category} />,
  }))
  return (
    <div className="wrap section">
      <Heading b={b} s={s} />
      {b.type === 'collections' && slides.length > 0 ? (
        <CardCarousel
          label={b.title || 'Shop by unit'}
          autoplay={s.animations !== false}
          direction="left"
          desktopGrid="room-grid"
          slides={slides}
        />
      ) : (
        <div className="room-grid">
          {cats.map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>
      )}
    </div>
  )
}
function CategoryCard({ category }: { category: Entry }) {
  const image = photo(category)
  return (
    <a className="room" href={'/collections/' + category.slug}>
      {image && (
        <img
          src={image}
          alt={category.image?.alt || category.title + ' interior'}
          loading="lazy"
          decoding="async"
        />
      )}
      <div className="room-label">
        <h3>{category.title}</h3>
        <span>
          <ArrowUpRight size={18} />
        </span>
      </div>
    </a>
  )
}
async function Featured({ b, s }: Props) {
  const products = (
    b.selectedProducts?.length
      ? b.selectedProducts.filter((c) => !!c.slug)
      : (await entries('products')).filter((c) => c.featured)
  ).slice(0, 8)
  if (!products.length) return null
  return (
    <div className="wrap section">
      <Heading b={b} s={s} />
      <CardCarousel
        label={b.title || 'Featured furniture'}
        autoplay={s.animations !== false}
        variant="marquee"
        slides={products.map((item) => ({ id: item.id, card: <Card item={item} /> }))}
      />
    </div>
  )
}
function Highlights({ b }: Props) {
  return (
    <div className="highlight-bar">
      <div className="wrap highlights">
        {b.items?.map((i, n) => {
          const Icon = icons[i.icon as keyof typeof icons] || Armchair
          return (
            <div key={n}>
              <Icon size={23} strokeWidth={1.45} />
              <span>{i.title}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
function Actions({ b, s }: Props) {
  return (
    <div className="actions">
      {b.button && (
        <a className="btn dark" href={destination(b.link, s)}>
          {b.button}
          <ArrowRight size={16} />
        </a>
      )}
      {b.secondaryButton && (
        <a className="underlink" href={destination(b.secondaryLink, s)}>
          {b.secondaryButton}
          <ArrowUpRight size={15} />
        </a>
      )}
    </div>
  )
}
function Split({ b, s }: Props) {
  return (
    <>
      <div className={'wrap section editorial ' + (b.variant || '')}>
        {(b.title === 'Manufacturers, makers and sellers' || photo(b)) && (
          <img
            className="editorial-pic"
            src={
              b.title === 'Manufacturers, makers and sellers'
                ? '/images/about-showroom.webp'
                : photo(b, 'hero')
            }
            alt={
              b.title === 'Manufacturers, makers and sellers'
                ? 'Kudanthai Furniture showroom in Kumbakonam'
                : b.image?.alt || b.caption || b.title
            }
            loading={b.title === 'Manufacturers, makers and sellers' ? 'eager' : 'lazy'}
            fetchPriority={b.title === 'Manufacturers, makers and sellers' ? 'high' : undefined}
            decoding="async"
          />
        )}
        <div>
          {b.eyebrow && (
            <div className="kicker">
              <i />
              {b.eyebrow}
            </div>
          )}
          <h2>{b.title}</h2>
          <p>{b.description}</p>
          {b.eyebrow === 'OUR MANUFACTURING' && (
            <ul className="split-desktop-details">
              <li>
                <strong>3 Dedicated Manufacturing Units</strong> — Particle board furniture, solid
                wood pieces, and cushioned luxury sofas built in-house.
              </li>
              <li>
                <strong>Seasoned Timber &amp; Precision Joinery</strong> — Quality hardwood framing,
                laminate finishes, and custom upholstery tailored to your space.
              </li>
              <li>
                <strong>Custom Dimensions &amp; Bulk Orders</strong> — Direct workshop pricing with
                made-to-measure sizing for homes, offices, and institutions.
              </li>
            </ul>
          )}
          {b.link === '/custom-furniture' && (
            <ul className="split-desktop-details">
              <li>
                <strong>Exact Room Measurements</strong> — Tailored width, height, and depth to fit
                your wall, corner, or floor plan cleanly.
              </li>
              <li>
                <strong>Choice of Wood, Laminates &amp; Fabrics</strong> — Select particle board
                finishes, solid wood polish, or sofa upholstery to match your interior.
              </li>
              <li>
                <strong>Direct Showroom Consultation</strong> — Share your size requirements for quick
                feasibility, timeline, and pricing guidance.
              </li>
            </ul>
          )}
          <Actions b={b} s={s} />
        </div>
      </div>
      {b.title === 'Manufacturers, makers and sellers' && (
        <div className="wrap section">
          <WorkshopPlaces />
        </div>
      )}
    </>
  )
}
function Location({ b, s }: Props) {
  return (
    <div className="wrap section location">
      <div>
        <div className="kicker">
          <i />
          {b.eyebrow}
        </div>
        <h2>{b.title}</h2>
        {photo(b) && (
          <img
            loading="lazy"
            decoding="async"
            src={photo(b)}
            alt={b.image?.alt || b.title}
          />
        )}
        <p>
          <MapPin />
          {s.address}
        </p>
        <p>
          <Clock3 />
          {s.hours} · {s.sunday}
        </p>
        <p>
          <Phone />
          <a href={destination('@phone', s)}>{s.phone}</a>
        </p>
        <Actions b={b} s={s} />
      </div>
      <div className="location-brand">
        <img
          src={s.showroomPhoto?.url || s.footerLogo?.url || s.logo?.url || '/images/logo-full.webp'}
          alt={s.name}
          loading="lazy"
        />
      </div>
    </div>
  )
}
async function Gallery({ b, s }: Props) {
  const list = b.items?.length ? b.items : (await entries('gallery')).slice(0, 3)
  return (
    <div className="wrap section">
      <Heading b={b} s={s} />
      <Pictures items={list} />
    </div>
  )
}
const manufacturingPlaces = [
  {
    name: 'Manufacturing Unit 1 — Woodwork & Framing',
    image: '/images/workshop-1.webp',
    alt: 'Kudanthai Furniture woodwork and timber framing workshop unit',
    address: 'Unit 1, Darasuram Industrial Area, Kumbakonam – 612702 (Placeholder details — update later)',
    description:
      'Dedicated to teakwood seasoning, precision timber cutting, and solid wood furniture framing.',
    mapLink: 'https://maps.app.goo.gl/2KYzgeZi6myuKx589',
  },
  {
    name: 'Manufacturing Unit 2 — Sofa & Upholstery',
    image: '/images/workshop-2.webp',
    alt: 'Kudanthai Furniture sofa crafting and upholstery workshop unit',
    address: 'Unit 2, Patteeswaram Road, Darasuram, Kumbakonam – 612702 (Placeholder details — update later)',
    description:
      'Focused on sofa frame assembly, cushioning, fabric upholstery, and final polishing.',
    mapLink: 'https://maps.app.goo.gl/2KYzgeZi6myuKx589',
  },
]

const stageDetails: Record<string, string[]> = {
  'Material preparation': [
    'Seasoned teak, country wood & high-density particle board selection',
    'Moisture & grain inspection before cutting',
  ],
  'Cutting & frame construction': [
    'Precision panel & timber cutting to exact measurements',
    'Reinforced joinery and sturdy structural framing',
  ],
  'Sofa manufacturing': [
    'Hardwood inner frames paired with high-resilience foam',
    'Custom fabric, rexine & cushioned upholstery work',
  ],
  'Assembly & finishing': [
    'Fine sanding, edge-banding & protective wood polish coats',
    'Hardware fitting, hinges & alignment checks',
  ],
  'Completed furniture': [
    'Final strength, finish & stability inspection',
    'Packed and ready for showroom display or home delivery',
  ],
}

function WorkshopPlaces() {
  return (
    <div className="workshop-places">
      <div className="kicker">
        <i />
        OUR MANUFACTURING PLACES
      </div>
      <h2>Two dedicated workshop units</h2>
      <p>Visit our manufacturing units in and around Darasuram, Kumbakonam.</p>
      <div className="workshop-places-grid">
        {manufacturingPlaces.map((place) => (
          <article className="workshop-place-card" key={place.name}>
            <img src={place.image} alt={place.alt} loading="lazy" decoding="async" />
            <div className="workshop-place-body">
              <h3>{place.name}</h3>
              <p>{place.description}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}

async function Process({ b, s }: Props) {
  const records = await entries('manufacturing')
  return (
    <div className="wrap section">
      <Heading b={b} s={s} />
      <div className="timeline">
        {records.map((r, i) => {
          const details = stageDetails[r.title] || []
          return (
            <article key={r.id}>
              <span>{String(i + 1).padStart(2, '0')}</span>
              <div className="timeline-body">
                <div className="timeline-copy">
                  <h3>{r.title}</h3>
                  <p>{r.description}</p>
                  {details.length > 0 && (
                    <ul className="timeline-desktop-details">
                      {details.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  )}
                </div>
                {photo(r) && (
                  <figure>
                    <img
                      src={photo(r, 'hero')}
                      alt={r.image?.alt || r.title}
                      loading={i < 2 ? 'eager' : 'lazy'}
                      fetchPriority={i === 0 ? 'high' : undefined}
                      decoding="async"
                    />
                    <figcaption>{r.caption}</figcaption>
                  </figure>
                )}
              </div>
            </article>
          )
        })}
      </div>
      <WorkshopPlaces />
    </div>
  )
}
function GoogleMark() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  )
}

async function Reviews({ b, s }: Props) {
  const reviews = await entries('reviews')
  return reviews.length ? (
    <div className="wrap section">
      <Heading b={b} s={s} />
      <div className="google-reviews-grid">
        {reviews.map((r) => {
          const reviewer = r.attribution?.trim() || r.title || 'Customer'
          const initial = reviewer.charAt(0).toUpperCase() || 'C'
          return (
            <article className="google-review-card" key={r.id}>
              <div className="google-review-head">
                <div className="google-review-author">
                  <span className="google-review-avatar" aria-hidden="true">
                    {initial}
                  </span>
                  <div>
                    <strong>{reviewer}</strong>
                    <small>Google Review</small>
                  </div>
                </div>
                <span className="google-review-badge" title="Google Review">
                  <GoogleMark />
                </span>
              </div>
              <div className="google-review-stars" aria-label="5 out of 5 stars">
                ★★★★★
              </div>
              <p className="google-review-text">{r.description}</p>
            </article>
          )
        })}
      </div>
    </div>
  ) : null
}
function Features({ b, s }: Props) {
  return (
    <div className="wrap section">
      <Heading b={b} s={s} />
      <div className="feature-grid">
        {b.items?.map((v, i) => (
          <article key={i}>
            <h3>{v.title}</h3>
            <p>{v.description}</p>
          </article>
        ))}
      </div>
    </div>
  )
}
const richTextConverters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  link: ({ node, nodesToJSX }) => {
    const children = nodesToJSX({ nodes: node.children })
    const fields = node.fields
    if (fields.linkType === 'internal') {
      const relation = fields.doc
      const slug = typeof relation?.value === 'object' && relation.value?.slug
      const prefix =
        relation?.relationTo === 'products'
          ? '/products'
          : relation?.relationTo === 'categories'
            ? '/collections'
            : ''
      return slugIsSafe(slug) ? (
        <a href={slug === 'home' && !prefix ? '/' : prefix + '/' + slug}>{children}</a>
      ) : (
        children
      )
    }
    const url = fields.url
    return linkIsSafe(url) &&
      (url?.startsWith('https://') || url === '/' || contentPathIsSafe(url)) ? (
      <a
        href={url}
        rel={fields.newTab ? 'noopener noreferrer' : undefined}
        target={fields.newTab ? '_blank' : undefined}
      >
        {children}
      </a>
    ) : (
      children
    )
  },
  autolink: ({ node, nodesToJSX }) => {
    const children = nodesToJSX({ nodes: node.children })
    const url = node.fields.url
    return url?.startsWith('https://') && linkIsSafe(url) ? <a href={url}>{children}</a> : children
  },
})
function Rich({ b, s }: Props) {
  return (
    <div className="wrap section rich">
      <Heading b={b} s={s} />
      {b.richText != null && (
        <RichText
          converters={richTextConverters}
          data={b.richText as ComponentProps<typeof RichText>['data']}
        />
      )}
    </div>
  )
}
function Faq({ b, s }: Props) {
  return (
    <div className="wrap section">
      <Heading b={b} s={s} />
      {b.items?.map((v, i) => (
        <details key={i}>
          <summary>{v.title}</summary>
          <p>{v.description}</p>
        </details>
      ))}
    </div>
  )
}
function Cta({ b, s }: Props) {
  return (
    <div className="wrap section cta">
      <div>
        <h2>{b.title}</h2>
        {b.description && <p>{b.description}</p>}
      </div>
      <Actions b={b} s={s} />
    </div>
  )
}
async function HeroSection({ b, s }: Props) {
  const heroItems = (await entries('gallery')).filter(
    (item) => (item as { tags?: string }).tags === 'hero-slider' && photo(item, 'hero'),
  )
  if (!heroItems.length) return <Hero block={b} s={s} />
  const [first, ...rest] = heroItems
  const block: Section = {
    ...b,
    image: first.image,
    sample: first.sample,
    caption: first.title,
    link: b.link,
    items: rest.map((item) => ({
      image: item.image,
      sample: item.sample,
      title: item.title,
      link: b.link,
    })),
  }
  return <Hero block={block} s={s} />
}
const registry = {
  hero: HeroSection,
  highlights: Highlights,
  collections: Categories,
  rooms: Categories,
  featured: Featured,
  split: Split,
  process: Process,
  gallery: () => null,
  features: Features,
  reviews: Reviews,
  location: Location,
  cta: Cta,
  richText: Rich,
  faq: Faq,
  carousel: ({ b }: Props) => (
    <div className="wrap section">
      <Pictures product items={(b.items ?? []) as Asset[]} />
    </div>
  ),
  brands: Gallery,
  divider: () => <hr className="wrap" />,
}
export function Sections({ blocks, s }: { blocks?: Section[]; s: Settings }) {
  return blocks
    ?.filter(
      (b) =>
        b.enabled !== false &&
        (!b.startsAt || Date.parse(b.startsAt) <= Date.now()) &&
        (!b.endsAt || Date.parse(b.endsAt) > Date.now()),
    )
    .map((b, i) => {
      const Component = registry[b.type]
      return Component ? (
        <div
          key={b.id || i}
          className={'block ' + (b.background || 'ivory') + ' device-' + (b.device || 'all')}
        >
          <Component b={b} s={s} />
        </div>
      ) : null
    })
}
