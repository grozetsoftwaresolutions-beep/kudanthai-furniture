import type { Metadata } from 'next'
import '../brand-fonts'
import '../brand.css'
import './showroom.css'
import '@/components/Theme.css'
import { Header, Footer } from '@/components/Shell'
import { ScrollReveal } from '@/components/ScrollReveal'
import { settings, entries } from '@/lib/data'
import { draftMode } from 'next/headers'

export const dynamic = 'force-dynamic'

const SITE_URL = 'https://www.kudanthaifurniture.com'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Kudanthai Furniture | Furniture & Sofa Makers in Kumbakonam',
    template: '%s',
  },
  description:
    'Explore furniture collections, custom sizes, sofa manufacturing and bulk enquiries from Kudanthai Furniture in Darasuram, Kumbakonam.',
  alternates: {
    canonical: '/',
  },
  verification: {
    google: '0RyB4U0m06c9E4p9lkji74fRIlW-Lry1Rur-eBx2nuw',
  },
  icons: {
    icon: [
      { url: '/favicon-48.png', sizes: '48x48', type: 'image/png' },
      { url: '/images/official-logo.png', type: 'image/png' },
    ],
    apple: [{ url: '/images/official-logo.png' }],
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: SITE_URL,
    siteName: 'Kudanthai Furniture',
    title: 'Kudanthai Furniture | Furniture & Sofa Makers in Kumbakonam',
    description:
      'Explore furniture collections, custom sizes, sofa manufacturing and bulk enquiries from Kudanthai Furniture in Darasuram, Kumbakonam.',
    images: [
      {
        url: '/images/official-logo.png',
        alt: 'Kudanthai Furniture logo',
      },
    ],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
    },
  },
}

export default async function Layout({ children }: { children: React.ReactNode }) {
  const [s, cats, draft] = await Promise.all([settings(), entries('categories'), draftMode()])
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        name: s.name || 'Kudanthai Furniture',
        url: `${SITE_URL}/`,
      },
      {
        '@type': 'FurnitureStore',
        '@id': `${SITE_URL}/#store`,
        name: s.name || 'Kudanthai Furniture',
        url: `${SITE_URL}/`,
        logo: {
          '@type': 'ImageObject',
          url: `${SITE_URL}/images/official-logo.png`,
        },
        image: `${SITE_URL}/images/about-showroom.webp`,
        telephone: s.phone || undefined,
        address: s.address
          ? {
              '@type': 'PostalAddress',
              streetAddress: s.address,
              addressLocality: 'Kumbakonam',
              addressRegion: 'Tamil Nadu',
              addressCountry: 'IN',
            }
          : undefined,
      },
    ],
  }
  return (
    <html
      lang="en"
      data-theme={s.accent}
      data-bg={s.backgroundTone}
      data-secondary={s.secondaryTone}
      data-highlight={s.highlightTone}
      data-font={s.fontPreset}
      data-header={s.headerPreset}
      data-footer={s.footerPreset}
      data-card={s.cardPreset}
      data-button={s.buttonPreset}
      data-radius={s.radiusPreset}
      data-motion={s.animations ? 'on' : 'off'}
    >
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <a className="skip" href="#main">
          Skip to content
        </a>
        {draft.isEnabled && (
          <div className="preview-bar">
            Private draft preview · <a href="/preview?exit=1">Exit preview</a>
          </div>
        )}
        <Header s={s} cats={cats} />
        <main id="main">{children}</main>
        <Footer s={s} cats={cats} />
        <ScrollReveal />
      </body>
    </html>
  )
}
