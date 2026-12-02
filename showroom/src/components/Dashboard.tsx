import type { Payload, Where } from 'payload'
type Metric = { label: string; collection: string; where?: Where }
const metrics: Metric[] = [
  { label: 'Total products', collection: 'products' },
  {
    label: 'Published products',
    collection: 'products',
    where: { _status: { equals: 'published' } },
  },
  { label: 'Draft products', collection: 'products', where: { _status: { equals: 'draft' } } },
  { label: 'Categories', collection: 'categories' },
  {
    label: 'Workshop photographs',
    collection: 'manufacturing',
    where: { image: { exists: true } },
  },
]
export async function Dashboard({ payload, user }: { payload: Payload; user: { role: string } }) {
  const cards =
    user.role === 'sales'
      ? []
      : await Promise.all(
          metrics.map(async (m) => ({
            ...m,
            count: (await payload.count({ collection: m.collection, where: m.where })).totalDocs,
          })),
        )
  return (
    <section className="owner-dashboard">
      <header className="dashboard-heading">
        <div>
          <h1>Showroom dashboard</h1>
          <p>Manage the catalogue and showroom content.</p>
        </div>
      </header>
      <div className="dashboard-metrics">
        {cards.map((c) => (
          <a key={c.label} href={'/admin/collections/' + c.collection}>
            <strong>{c.count}</strong>
            {c.label}
          </a>
        ))}
      </div>
      <div className="dashboard-actions">
        {user.role !== 'sales' && (
          <>
            <a href="/admin/products/new">Add product</a>
            <a href="/admin/collections/categories/create">Add category</a>
            <a href="/admin/collections/media/create">Upload photograph</a>
            <a href="/admin/homepage">Edit homepage</a>
            <a href="/admin/manufacturing">Edit manufacturing</a>
          </>
        )}
        {user.role === 'owner' && <a href="/admin/settings/contact">Contact information</a>}
      </div>
    </section>
  )
}
