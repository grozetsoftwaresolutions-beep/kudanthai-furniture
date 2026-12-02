import { Search, SlidersHorizontal, ArrowRight } from 'lucide-react'
import { entries } from '@/lib/data'
import { Card } from './Sections'
import { FilterPanel } from './FilterPanel'
import { type Entry } from '@/lib/design'
export type Query = Record<string, string | string[] | undefined>
const val = (q: Query, k: string) => (typeof q[k] === 'string' ? (q[k] as string) : '')
export async function Catalogue({ category, q }: { category?: Entry; q: Query }) {
  const [products, categories] = await Promise.all([entries('products'), entries('categories')])
  const search = val(q, 'q').trim(),
    material = val(q, 'material'),
    custom = val(q, 'custom'),
    sort = val(q, 'sort'),
    selected = category?.slug || val(q, 'category'),
    limit = Math.max(48, Math.min(Number(val(q, 'limit')) || 48, 1000))
  const materials = [...new Set(products.map((p) => p.material).filter((m): m is string => !!m))]
  const searchTerms = search.toLowerCase().split(/\s+/).filter(Boolean)
  const list = products
    .filter((p) => {
      const productCategories = [...(p.categories || []), ...(p.subcategories || [])]
      const searchableText = [
        p.title,
        p.slug,
        p.code,
        p.description,
        p.material,
        p.dimensions,
        p.availability,
        ...(p.variants || []).flatMap((v) => [v.name, v.description]),
        ...(p.specs || []).flatMap((s) => [s.label, s.value]),
        ...productCategories.flatMap((c) => [c.title, c.parent?.title, c.description]),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return (
        (!searchTerms.length || searchTerms.every((term) => searchableText.includes(term))) &&
        (!selected ||
          productCategories.some((c) => c.slug === selected || c.parent?.slug === selected)) &&
        (!material || p.material === material) &&
        (!custom || p.custom)
      )
    })
    .sort((a, b) =>
      sort === 'az'
        ? a.title.localeCompare(b.title)
        : sort === 'za'
          ? b.title.localeCompare(a.title)
          : sort === 'price'
            ? (a.price ?? Infinity) - (b.price ?? Infinity)
            : (a.order ?? 100) - (b.order ?? 100),
    )
  const action = category ? '/collections/' + category.slug : '/collections'
  const params = new URLSearchParams()
  for (const [k, v] of Object.entries(q)) if (typeof v === 'string') params.set(k, v)
  params.set('limit', String(limit + 12))
  const form = (
    <form method="get" action="/collections" className="filter-fields">
      <label>
        Search furniture
        <div className="search-box">
          <Search size={17} />
          <input name="q" defaultValue={search} placeholder="Sofas, beds, tables…" />
        </div>
      </label>
      <label>
        Collection
        <select name="category" defaultValue={selected}>
          <option value="">All furniture</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.parent ? '— ' : ''}
              {c.title}
            </option>
          ))}
        </select>
      </label>
      {materials.length > 0 && (
        <label>
          Material
          <select name="material" defaultValue={material}>
            <option value="">All materials</option>
            {materials.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </label>
      )}
      <label>
        Sort by
        <select name="sort" defaultValue={sort}>
          <option value="">Featured order</option>
          <option value="az">Name A–Z</option>
          <option value="za">Name Z–A</option>
          <option value="price">Price, low to high</option>
        </select>
      </label>
      <label className="check">
        <input type="checkbox" name="custom" value="1" defaultChecked={!!custom} />
        Custom sizes available
      </label>
      <button className="btn dark">
        Apply filters <ArrowRight size={15} />
      </button>
      <a className="underlink" href="/collections">
        Clear filters
      </a>
    </form>
  )
  return (
    <div className="wrap catalogue">
      <aside>
        <h2>
          <SlidersHorizontal size={18} />
          Filters
        </h2>
        {form}
      </aside>
      <div>
        <div className="chips">
          <a className={!selected ? 'selected' : ''} href="/collections">
            All furniture
          </a>
          {categories
            .filter((c) => !c.parent)
            .map((c) => (
              <a
                key={c.id}
                className={selected === c.slug ? 'selected' : ''}
                href={'/collections/' + c.slug}
              >
                {c.title}
              </a>
            ))}
        </div>
        <div className="result-bar">
          <span>
            {list.length} {list.length === 1 ? 'piece' : 'pieces'}
            {search ? ' matching “' + search + '”' : ''}
            {search && (
              <>
                {' · '}
                <a className="underlink" href={action}>
                  Clear search
                </a>
              </>
            )}
          </span>
          <FilterPanel>{form}</FilterPanel>
        </div>
        {list.length ? (
          <div className="piece-grid catalogue-grid">
            {list.slice(0, limit).map((p) => (
              <Card key={p.id} item={p} />
            ))}
          </div>
        ) : (
          <div className="empty">
            <h3>No matching furniture</h3>
            <p>Try another search or explore all collections.</p>
            <a className="btn dark" href="/collections">
              Clear filters
            </a>
          </div>
        )}
        {list.length > limit && (
          <a className="btn dark" href={action + '?' + params}>
            Load more furniture
          </a>
        )}
        <p className="fine">
          Illustrative collection photographs are identified on product pages. Contact the showroom
          for current availability.
        </p>
      </div>
    </div>
  )
}
