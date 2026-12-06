import type { Metadata } from 'next'
import { ChevronRight } from 'lucide-react'
import { database, settings } from '@/lib/data'
import { type Asset, type Photo } from '@/lib/design'
import { Pictures } from '@/components/Pictures'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Our Gallery | Kudanthai Furniture',
  description: 'Explore showroom and manufacturing photographs from Kudanthai Furniture.',
}

type MediaRecord = Photo & {
  id: string | number
  caption?: string
}

export default async function GalleryPage() {
  const [s, p] = await Promise.all([settings(), database()])
  const result = await p.find({
    collection: 'media',
    limit: 200,
    sort: 'createdAt',
    depth: 0,
  })

  const groups: Array<{ heading: string; items: Asset[] }> = []
  const byHeading = new Map<string, Asset[]>()

  for (const raw of result.docs as unknown as MediaRecord[]) {
    const heading = typeof raw.caption === 'string' ? raw.caption.trim() : ''
    if (!heading || !raw.url) continue
    const key = heading.toLowerCase()
    let list = byHeading.get(key)
    if (!list) {
      list = []
      byHeading.set(key, list)
      groups.push({ heading, items: list })
    }
    list.push({
      image: raw,
    })
  }

  return (
    <>
      <div className="wrap page-intro">
        <nav className="crumb" aria-label="Breadcrumb">
          <a href="/">Home</a>
          <ChevronRight size={12} />
          <span>Our Gallery</span>
        </nav>
        <div className="intro-flex">
          <div>
            <div className="kicker">
              <i />
              {s.name}
            </div>
            <h1>Our Gallery</h1>
            <p>Explore photographs from our showroom and manufacturing units.</p>
          </div>
        </div>
      </div>

      {groups.length ? (
        groups.map((group) => (
          <section className="wrap section gallery-group" key={group.heading}>
            <h2 className="gallery-group-heading">{group.heading}</h2>
            <Pictures items={group.items} />
          </section>
        ))
      ) : (
        <div className="wrap section">
          <p className="empty">Gallery photographs will appear here once uploaded.</p>
        </div>
      )}
    </>
  )
}
