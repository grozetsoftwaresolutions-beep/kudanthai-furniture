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
  const currentCategory = selected ? categories.find((c) => c.slug === selected) : undefined
  const activeUnit = currentCategory?.parent
    ? categories.find((c) => c.id === currentCategory.parent?.id) || currentCategory.parent
    : currentCategory
  const subcategories = activeUnit
    ? categories.filter((c) => c.parent?.id === activeUnit.id)
    : []
  const materials = [...new Set(products.map((p) => p.material).filter((m): m is string => !!m))]
  const searchTerms = search.toLowerCase().split(/\s+/).filter(Boolean)
  const searchableFor = (p: Entry) => {
    const productCategories = [...(p.categories || []), ...(p.subcategories || [])]
    return [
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
  }
  const matchesBaseFilters = (p: Entry) => {
    const productCategories = [...(p.categories || []), ...(p.subcategories || [])]
    return (
      (!selected ||
        productCategories.some((c) => c.slug === selected || c.parent?.slug === selected)) &&
      (!material || p.material === material) &&
      (!custom || p.custom)
    )
  }
  const exactList = products
    .filter((p) => {
      const searchableText = searchableFor(p)
      return (
        (!searchTerms.length || searchTerms.every((term) => searchableText.includes(term))) &&
        matchesBaseFilters(p)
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

  const showingRelated = searchTerms.length > 0 && exactList.length === 0
  const list = showingRelated
    ? (() => {
        const scored = products
          .map((p) => {
            const text = searchableFor(p)
            let score = 0
            for (const term of searchTerms) {
              if (text.includes(term)) score += 4
              else if (term.length >= 3 && text.includes(term.slice(0, 3))) score += 2
            }
            if (matchesBaseFilters(p)) score += 1
            if (p.featured) score += 0.5
            return { p, score }
          })
          .sort((a, b) => b.score - a.score)
        const related = scored.filter((item) => item.score >= 2).map((item) => item.p)
        if (related.length) return related
        const inCategory = products.filter((p) => matchesBaseFilters(p))
        return inCategory.length ? inCategory : products
      })()
    : exactList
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
        Unit
        <select name="category" defaultValue={selected}>
          <option value="">All units</option>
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
        <form method="get" action={action} className="catalogue-search" role="search">
          <div className="search-box">
            <Search size={17} />
            <input
              name="q"
              type="search"
              defaultValue={search}
              placeholder="Search furniture (sofas, cupboards, cots, tables…)"
              aria-label="Search furniture"
            />
          </div>
          {material && <input type="hidden" name="material" value={material} />}
          {custom && <input type="hidden" name="custom" value={custom} />}
          {sort && <input type="hidden" name="sort" value={sort} />}
          <button className="btn dark" type="submit">
            Search
          </button>
        </form>
        <div className="chips">
          <a className={!selected ? 'selected' : ''} href="/collections">
            All furniture
          </a>
          {categories
            .filter((c) => !c.parent)
            .map((c) => (
              <a
                key={c.id}
                className={activeUnit?.slug === c.slug ? 'selected' : ''}
                href={'/collections/' + c.slug}
              >
                {c.title}
              </a>
            ))}
        </div>
        {activeUnit && subcategories.length > 0 && (
          <div className="chips subchips" aria-label={activeUnit.title + ' subcategories'}>
            <a
              className={selected === activeUnit.slug ? 'selected' : ''}
              href={'/collections/' + activeUnit.slug}
            >
              All {activeUnit.title.replace(/^Unit \d+:\s*/i, '')}
            </a>
            {subcategories.map((sub) => (
              <a
                key={sub.id}
                className={selected === sub.slug ? 'selected' : ''}
                href={'/collections/' + sub.slug}
              >
                {sub.title}
              </a>
            ))}
          </div>
        )}
        <div className="result-bar">
          <span>
            {showingRelated
              ? `Related furniture for “${search}” (${list.length})`
              : `${list.length} ${list.length === 1 ? 'piece' : 'pieces'}${search ? ' matching “' + search + '”' : ''}`}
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
