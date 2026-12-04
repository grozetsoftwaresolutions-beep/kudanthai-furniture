'use client'

import { useEffect, useMemo, useState } from 'react'
import { useField } from '@payloadcms/ui'
import { Check } from 'lucide-react'

type CategoryDoc = {
  id: number | string
  title: string
  slug: string
  parent?: number | string | { id: number | string; slug?: string; title?: string } | null
}

const UNIT_SLUGS = [
  'particle-board-furniture',
  'solid-wood-furniture',
  'cushioned-luxury-sofas',
] as const

const UNIT_FALLBACK_TITLES: Record<string, string> = {
  'particle-board-furniture': 'Unit 1: Particle Board Furniture',
  'solid-wood-furniture': 'Unit 2: Solid Wood Furniture',
  'cushioned-luxury-sofas': 'Unit 3: Cushioned & Luxury Sofas',
}

function extractIds(value: unknown): Array<number | string> {
  if (!Array.isArray(value)) return []
  const ids: Array<number | string> = []
  for (const item of value) {
    if (typeof item === 'number' || typeof item === 'string') {
      if (item !== '') ids.push(item)
    } else if (item && typeof item === 'object' && 'id' in item) {
      const id = (item as { id?: unknown }).id
      if (typeof id === 'number' || typeof id === 'string') ids.push(id)
    }
  }
  return ids
}

function parentSlugOf(cat: CategoryDoc): string | undefined {
  if (cat.parent && typeof cat.parent === 'object') return cat.parent.slug
  return undefined
}

export function ProductCategoriesField() {
  const { value, setValue, showError, errorMessage } = useField<unknown>({ path: 'categories' })
  const [categories, setCategories] = useState<CategoryDoc[]>([])
  const [loading, setLoading] = useState(true)
  const [activeUnitSlug, setActiveUnitSlug] = useState<string>('')

  const selectedIds = useMemo(() => extractIds(value), [value])
  const selectedKeySet = useMemo(() => new Set(selectedIds.map((id) => String(id))), [selectedIds])

  useEffect(() => {
    let active = true
    fetch('/api/categories?limit=100&depth=1&sort=order', { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return
        if (Array.isArray(data?.docs)) {
          setCategories(data.docs as CategoryDoc[])
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const unitGroups = useMemo(() => {
    const bySlug = new Map<string, CategoryDoc>()
    for (const cat of categories) bySlug.set(cat.slug, cat)

    const unitSet = new Set<string>(UNIT_SLUGS)
    const groups: Array<{
      slug: string
      title: string
      unitDoc: CategoryDoc | undefined
      items: CategoryDoc[]
    }> = UNIT_SLUGS.map((unitSlug) => {
      const unitDoc = bySlug.get(unitSlug)
      const subs = categories.filter(
        (cat) => parentSlugOf(cat) === unitSlug || (unitDoc && cat.parent === unitDoc.id),
      )
      return {
        slug: unitSlug,
        title: unitDoc?.title || UNIT_FALLBACK_TITLES[unitSlug],
        unitDoc,
        items: unitDoc ? [unitDoc, ...subs] : subs,
      }
    })

    const others = categories.filter((cat) => {
      if (unitSet.has(cat.slug)) return false
      const pSlug = parentSlugOf(cat)
      return !pSlug || !unitSet.has(pSlug)
    })

    if (others.length) {
      groups.push({
        slug: 'other',
        title: 'Other Units',
        unitDoc: undefined,
        items: others,
      })
    }

    return groups
  }, [categories])

  const inferredUnitSlug = useMemo(() => {
    if (!selectedIds.length || !unitGroups.length) return ''
    const match = unitGroups.find((g) => g.items.some((item) => selectedKeySet.has(String(item.id))))
    return match?.slug || ''
  }, [selectedIds.length, selectedKeySet, unitGroups])

  const currentUnitSlug = activeUnitSlug || inferredUnitSlug
  const activeGroup = unitGroups.find((g) => g.slug === currentUnitSlug)

  function toggle(id: number | string) {
    const key = String(id)
    if (selectedKeySet.has(key)) {
      setValue(selectedIds.filter((item) => String(item) !== key))
    } else {
      setValue([...selectedIds, id])
    }
  }

  return (
    <div className="field-type product-categories-field">
      <div className="product-images-head">
        <label className="field-label" htmlFor="product-unit-select">
          Units &amp; subcategories <span className="required">*</span>
        </label>
        <span className="product-images-count">{selectedIds.length} selected</span>
      </div>
      <p className="field-description">
        Choose a Unit from the dropdown, then select its subcategories below.
      </p>

      {loading ? (
        <div className="product-category-section">
          <p className="product-category-empty">Loading units…</p>
        </div>
      ) : (
        <div className="product-category-sections">
          <select
            id="product-unit-select"
            className="product-unit-select"
            value={currentUnitSlug}
            onChange={(e) => setActiveUnitSlug(e.target.value)}
          >
            <option value="">Select a Unit…</option>
            {unitGroups.map((group) => (
              <option key={group.slug} value={group.slug}>
                {group.title}
              </option>
            ))}
          </select>

          {activeGroup && (
            <div className="product-category-section">
              <div className="product-category-section-head">
                <strong>{activeGroup.title}</strong>
                <span>{activeGroup.items.length} options</span>
              </div>
              {activeGroup.items.length ? (
                <div className="product-category-pills">
                  {activeGroup.items.map((cat) => {
                    const checked = selectedKeySet.has(String(cat.id))
                    const isUnit = activeGroup.unitDoc?.id === cat.id
                    return (
                      <button
                        type="button"
                        key={cat.id}
                        className={'product-category-pill' + (checked ? ' is-selected' : '')}
                        aria-pressed={checked}
                        onClick={() => toggle(cat.id)}
                      >
                        <span className="product-category-check" aria-hidden="true">
                          {checked && <Check size={13} />}
                        </span>
                        <span>{isUnit ? `All ${cat.title}` : cat.title}</span>
                      </button>
                    )
                  })}
                </div>
              ) : (
                <p className="product-category-empty">No subcategories in this unit yet.</p>
              )}
            </div>
          )}
        </div>
      )}
      {showError && errorMessage && <p className="product-images-error">{errorMessage}</p>}
    </div>
  )
}
