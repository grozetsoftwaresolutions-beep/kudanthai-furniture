import type { Metadata } from 'next'
import { Suspense } from 'react'
import Loading from '@/components/Loading'
import { notFound, permanentRedirect, redirect } from 'next/navigation'
import { MapPin, Phone, Clock3, ArrowRight, ChevronRight } from 'lucide-react'
import { bySlug, settings, entries, oldAddress } from '@/lib/data'
import { destination, photo, type Entry, type Settings } from '@/lib/design'
import { Card, Sections } from '@/components/Sections'
import { Catalogue, type Query } from '@/components/Catalogue'
import { Pictures } from '@/components/Pictures'
import { EnquiryForm } from '@/components/EnquiryForm'
import { enquiryPrivacy, legacyEnquiryPrivacy } from '@/lib/enquiry'
import { OpeningHours } from '@/components/OpeningHours'
import { productData, breadcrumbData, jsonScript } from '@/lib/structured'
import { WhatsIcon } from '@/components/Shell'
export const dynamic = 'force-dynamic'
type Props = { params: Promise<{ route?: string[] }>; searchParams: Promise<Query> }
async function record(route: string[]) {
  if (!route.length) return bySlug('pages', 'home')
  if (route.length === 1 && route[0] !== 'home' && route[0] !== 'gallery') {
    const page = await bySlug('pages', route[0])
    return route[0] === 'privacy-policy' && page?.description === legacyEnquiryPrivacy
      ? { ...page, description: enquiryPrivacy }
      : page
  }
  if (route.length === 2 && ['collections', 'products'].includes(route[0]))
    return bySlug(route[0] === 'products' ? 'products' : 'categories', route[1])
  return undefined
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { route = [] } = await params,
    [s, page] = await Promise.all([settings(), record(route)])
  if (!page) return { title: 'Page not found', robots: { index: false } }
  const title =
      page.seoTitle || (route.length ? page.title + ' | ' + s.name : s.seoTitle || s.name),
    description = page.seoDescription || page.description || s.seoDescription
  const origin = s.domain || process.env.NEXT_PUBLIC_SITE_URL
  const image = page.socialImage?.url || s.socialImage?.url || photo(page)
  return {
    title,
    description,
    icons: { icon: s.favicon?.url || '/images/logo-mark.webp' },
    ...(origin
      ? {
          metadataBase: new URL(origin),
          alternates: { canonical: page.canonicalPath || '/' + route.join('/') },
        }
      : {}),
    openGraph: {
      title,
      description,
      type: 'website',
      ...(image && origin ? { images: [new URL(image, origin).href] } : {}),
    },
    robots: !origin || page.noIndex ? { index: false, follow: !!origin } : undefined,
  }
}
function Breadcrumb({ path, title }: { path: string[]; title: string }) {
  return (
    <nav className="crumb" aria-label="Breadcrumb">
      <a href="/">Home</a>
      <ChevronRight size={12} />
      {path.length > 1 && (
        <>
          <a href="/collections">Collections</a>
          <ChevronRight size={12} />
        </>
      )}
      <span>{title}</span>
    </nav>
  )
}
function Contact({ s }: { s: Settings }) {
  return (
    <aside className="contact-detail">
      <h2>Showroom details</h2>
      <div>
        <MapPin />
        <p>
          {s.address}
          <small lang="ta">{s.tamilAddress}</small>
          <a className="underlink" href={s.maps}>
            Get directions <ArrowRight size={14} />
          </a>
        </p>
      </div>
      <div>
        <Phone />
        <p>
          <a href={destination('@phone', s)}>{s.phone}</a>
          <br />
          <a href={destination('@whatsapp', s)}>WhatsApp the showroom</a>
          {s.secondPhone && (
            <>
              <br />
              <a href={'tel:' + s.secondPhone}>{s.secondPhone}</a>
            </>
          )}
          {s.email && (
            <>
              <br />
              <a href={'mailto:' + s.email}>{s.email}</a>
            </>
          )}
        </p>
      </div>
      <div>
        <Clock3 />
        <p>
          {s.hours}
          <br />
          {s.sunday}
        </p>
      </div>
      <OpeningHours s={s} />
      {s.locationNote && <p>{s.locationNote}</p>}
      {s.showroomPhoto?.url && (
        <img src={s.showroomPhoto.url} alt={s.showroomPhoto.alt || 'Showroom'} />
      )}{' '}
      {s.mapEmbed && (
        <iframe title="Showroom map" loading="lazy" src={s.mapEmbed} referrerPolicy="no-referrer" />
      )}
      <small>GSTIN {s.gstin}</small>
    </aside>
  )
}
async function Product({ p, s }: { p: Entry; s: Settings }) {
  const related = (await entries('products'))
      .filter(
        (x) => x.id !== p.id && x.categories?.some((c) => p.categories?.some((k) => k.id === c.id)),
      )
      .slice(0, 4),
    url = (s.domain || process.env.NEXT_PUBLIC_SITE_URL || '') + '/products/' + p.slug
  return (
    <div className="wrap section product-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonScript(productData(p, s)) }}
      />
      <Breadcrumb path={['products', p.slug]} title={p.title} />
      <div className="product-split">
        <Pictures
          product
          items={[
            p,
            ...(p.photos || []),
            ...(p.variants || []).map(({ name, image }) => ({ title: name, image })),
          ]}
        />
        <div>
          <div className="kicker">
            <i />
            {p.categories?.[0]?.title}
          </div>
          <h1>{p.title}</h1>
          {p.code && <small>{p.code}</small>}
          <p>{p.description}</p>
          <h3>{p.price != null ? '₹' + p.price.toLocaleString('en-IN') : 'Enquire for price'}</h3>
          <dl>
            {[
              ...(p.specs || []),
              {
                label: 'Subcategory',
                value: p.subcategories?.map((category) => category.title).join(', '),
              },
              { label: 'Material', value: p.material },
              { label: 'Dimensions', value: p.dimensions },
              { label: 'Availability', value: p.availability },
              { label: 'Custom sizes', value: p.custom ? 'Available on enquiry' : undefined },
            ]
              .filter((v) => v.value)
              .map((v) => (
                <div key={v.label}>
                  <dt>{v.label}</dt>
                  <dd>{v.value}</dd>
                </div>
              ))}
          </dl>
          {!!p.variants?.length && (
            <details>
              <summary>Available variations</summary>
              <dl>
                {p.variants.map((variant, index) => (
                  <div key={index}>
                    <dt>{variant.name}</dt>
                    <dd>{variant.description}</dd>
                  </div>
                ))}
              </dl>
            </details>
          )}
          <div className="actions">
            <a
              className="btn whatsapp"
              href={destination(
                '@whatsapp',
                s,
                'Hello ' +
                  s.name +
                  ', I am interested in ' +
                  p.title +
                  '. Please share the price, available sizes and customization details. ' +
                  url,
              )}
            >
              <WhatsIcon />
              Enquire on WhatsApp
            </a>
            <a className="btn outline" href={destination('@phone', s)}>
              <Phone size={16} />
              Call showroom
            </a>
            <a className="btn outline" href={'/enquiry?product=' + encodeURIComponent(p.title)}>
              Send a product enquiry
            </a>
          </div>
          <a
            className="underlink"
            href={'/custom-furniture?product=' + encodeURIComponent(p.title)}
          >
            Request a custom size <ArrowRight size={15} />
          </a>
          {p.sample && !p.image && (
            <p className="fine">
              Illustrative collection photograph. Confirm available designs with the showroom.
            </p>
          )}
        </div>
      </div>
      {related.length > 0 && (
        <section className="section">
          <h2>Related furniture</h2>
          <div className="piece-grid">
            {related.map((x) => (
              <Card key={x.id} item={x} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
export default async function Page({ params, searchParams }: Props) {
  const { route = [] } = await params,
    [s, p, q] = await Promise.all([settings(), record(route), searchParams])
  if (!p) {
    const previous = await oldAddress('/' + route.join('/'))
    if (previous?.permanent) permanentRedirect(previous.destination)
    if (previous) redirect(previous.destination)
    notFound()
  }
  const first = route[0] || 'home'
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FurnitureStore',
    name: s.name,
    telephone: s.phone,
    address: {
      '@type': 'PostalAddress',
      streetAddress: s.address,
      addressLocality: s.city,
      addressRegion: s.state,
      postalCode: s.postcode,
      addressCountry: s.country,
    },
    hasMap: s.maps,
    ...(s.domain ? { url: s.domain } : {}),
  }
  if (first === 'home')
    return (
      <>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
        />
        <Sections blocks={p.sections} s={s} />
      </>
    )
  if (first === 'products') return <Product p={p} s={s} />
  const isCategory = first === 'collections' && route.length === 2
  return (
    <>
      {(s.domain || process.env.NEXT_PUBLIC_SITE_URL) && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonScript(
              breadcrumbData(route, p.title, s.domain || process.env.NEXT_PUBLIC_SITE_URL),
            ),
          }}
        />
      )}
      <div className="wrap page-intro">
        <Breadcrumb path={route} title={p.title} />
        <div className="intro-flex">
          <div>
            {(p.eyebrow || isCategory) && (
              <div className="kicker">
                <i />
                {p.eyebrow || 'FURNITURE COLLECTION'}
              </div>
            )}
            <h1>
              {p.title}
              {p.accent && <em>{p.accent}</em>}
            </h1>
            {p.description && <p>{p.description}</p>}
            {p.button && (
              <a className="btn dark" href={destination(p.link, s)}>
                {p.button} <ArrowRight size={16} />
              </a>
            )}
          </div>
          {photo(p) && <img className="intro-image" src={photo(p)} alt={p.image?.alt || p.title} />}
        </div>
      </div>
      {first === 'collections' && (
        <Suspense fallback={<Loading />}>
          <Catalogue category={isCategory ? p : undefined} q={q} />
        </Suspense>
      )}
      {['enquiry', 'contact', 'custom-furniture', 'bulk-orders'].includes(first) && (
        <div className="wrap contact-grid">
          <Contact s={s} />
          <EnquiryForm
            s={s}
            categories={await entries('categories')}
            initial={
              first === 'custom-furniture'
                ? 'Custom size'
                : first === 'bulk-orders'
                  ? 'Bulk order'
                  : q.product
                    ? 'Product'
                    : 'General'
            }
            product={typeof q.product === 'string' ? q.product : ''}
          />
        </div>
      )}
      <Sections blocks={p.sections} s={s} />
    </>
  )
}
