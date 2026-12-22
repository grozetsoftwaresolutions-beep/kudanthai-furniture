import type { Metadata } from 'next'
import { ChevronRight } from 'lucide-react'
import { settings } from '@/lib/data'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Wooden Furnitures Manufacturing | Kudanthai Furniture',
  description: 'Explore solid wood and wooden furniture manufacturing with Kudanthai Furniture.',
}

const woodenStages = [
  {
    title: 'Timber selection & seasoning',
    description:
      'Every piece begins with carefully chosen seasoned teakwood, country wood, and high-density boards inspected for strength and grain.',
    details: [
      'Seasoned teakwood, country wood & engineered board selection',
      'Moisture level & grain consistency inspection before milling',
    ],
    image: '/images/wooden-stage-1.webp',
    alt: 'Seasoned teakwood and country wood planks stacked for inspection in the workshop',
  },
  {
    title: 'Precision cutting & joinery',
    description:
      'Planks and panels are measured, cut, and shaped into sturdy mortise-and-tenon and reinforced joints for lasting durability.',
    details: [
      'Accurate timber sizing and panel cutting to customer dimensions',
      'Traditional mortise-and-tenon and dowel joinery preparation',
    ],
    image: '/images/wooden-stage-2.webp',
    alt: 'Carpenter cutting and shaping solid teakwood planks at a workbench',
  },
  {
    title: 'Carving & structural assembly',
    description:
      'Skilled artisans assemble cots, wardrobes, dining tables, and storage units with solid framing and detailed woodwork.',
    details: [
      'Clamped structural assembly for cots, wardrobes & dining frames',
      'Custom panel profiles, headboard detailing & smooth edge shaping',
    ],
    image: '/images/wooden-stage-3.webp',
    alt: 'Artisans assembling a solid teakwood cot frame in the workshop',
  },
  {
    title: 'Sanding & wood polishing',
    description:
      'Each surface undergoes fine sanding, hardware fitting, and multiple protective coats of rich wood polish.',
    details: [
      'Multi-stage sanding, edge-banding & natural wood polish coats',
      'Hinge, drawer channel & structural alignment quality checks',
    ],
    image: '/images/wooden-stage-4.webp',
    alt: 'Craftsman fine-sanding and polishing a solid teakwood furniture surface',
  },
  {
    title: 'Completed wooden furniture',
    description:
      'Finished wooden furniture passes final strength, stability, and finish inspection before showroom display or delivery.',
    details: [
      'Final polish gloss, joint stability & dimension inspection',
      'Carefully packed and ready for showroom display or home delivery',
    ],
    image: '/images/wooden-stage-5.webp',
    alt: 'Completed solid teakwood cot, dining set, and wardrobe ready for delivery',
  },
]

const workshopPlaces = [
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
    name: 'Manufacturing Unit 2 — Finishing & Assembly',
    image: '/images/workshop-2.webp',
    alt: 'Kudanthai Furniture finishing and assembly workshop unit',
    address: 'Unit 2, Patteeswaram Road, Darasuram, Kumbakonam – 612702 (Placeholder details — update later)',
    description:
      'Focused on final assembly, fine sanding, wood polishing, and quality inspection before delivery.',
    mapLink: 'https://maps.app.goo.gl/2KYzgeZi6myuKx589',
  },
]

export default async function WoodenFurnitureManufacturingPage() {
  const s = await settings()

  return (
    <>
      <div className="wrap page-intro">
        <nav className="crumb" aria-label="Breadcrumb">
          <a href="/">Home</a>
          <ChevronRight size={12} />
          <a href="/manufacturing">Manufacturing</a>
          <ChevronRight size={12} />
          <span>Wooden Furnitures Manufacturing</span>
        </nav>
        <div className="intro-flex">
          <div>
            <div className="kicker">
              <i />
              OUR WOODWORK WORKSHOP
            </div>
            <h1>Wooden furnitures crafted to endure</h1>
            <p>
              Explore solid wood and particle board furniture manufacturing with {s.name}.
            </p>
          </div>
        </div>
      </div>

      <section className="tone-ivory">
        <div className="wrap section">
          <div className="section-head">
            <div>
              <h2>Inside the wooden workshop</h2>
            </div>
          </div>

          <div className="timeline">
            {woodenStages.map((stage, i) => (
              <article key={stage.title}>
                <span>{String(i + 1).padStart(2, '0')}</span>
                <div className="timeline-body">
                  <div className="timeline-copy">
                    <h3>{stage.title}</h3>
                    <p>{stage.description}</p>
                    <ul className="timeline-desktop-details">
                      {stage.details.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  </div>
                  <figure>
                    <img
                      src={stage.image}
                      alt={stage.alt}
                      loading={i < 2 ? 'eager' : 'lazy'}
                      fetchPriority={i === 0 ? 'high' : undefined}
                      decoding="async"
                    />
                  </figure>
                </div>
              </article>
            ))}
          </div>

          <div className="workshop-places">
            <div className="kicker">
              <i />
              OUR MANUFACTURING PLACES
            </div>
            <h2>Two dedicated workshop units</h2>
            <p>Visit our manufacturing units in and around Darasuram, Kumbakonam.</p>
            <div className="workshop-places-grid">
              {workshopPlaces.map((place) => (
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
        </div>
      </section>
    </>
  )
}
