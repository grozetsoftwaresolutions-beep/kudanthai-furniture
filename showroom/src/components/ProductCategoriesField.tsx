'use client'

import { useEffect, useMemo, useState } from 'react'
import { useDocumentInfo, useField } from '@payloadcms/ui'
import { Check, Lock } from 'lucide-react'

const MAX_PRODUCTS_PER_UNIT = 12
const MAX_PRODUCTS_PER_SUBCATEGORY = 5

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
  const { id: currentProductId } = useDocumentInfo()
  const { value, setValue, showError, errorMessage } = useField<unknown>({ path: 'categories' })
  const [categories, setCategories] = useState<CategoryDoc[]>([])
  const [unitCounts, setUnitCounts] = useState<Record<string, number>>({})
  const [subCounts, setSubCounts] = useState<Record<string, number>>({})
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
      subcategories: CategoryDoc[]
    }> = UNIT_SLUGS.map((unitSlug) => {
      const unitDoc = bySlug.get(unitSlug)
      const subs = categories.filter(
        (cat) => parentSlugOf(cat) === unitSlug || (unitDoc && cat.parent === unitDoc.id),
      )
      return {
        slug: unitSlug,
        title: unitDoc?.title || UNIT_FALLBACK_TITLES[unitSlug],
        unitDoc,
        subcategories: subs,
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
        subcategories: others,
      })
    }

    return groups
  }, [categories])

  const inferredUnitSlug = useMemo(() => {
    if (!selectedIds.length || !unitGroups.length) return ''
    const match = unitGroups.find(
      (g) =>
        (g.unitDoc && selectedKeySet.has(String(g.unitDoc.id))) ||
        g.subcategories.some((sub) => selectedKeySet.has(String(sub.id))),
    )
    return match?.slug || ''
  }, [selectedIds.length, selectedKeySet, unitGroups])

  const currentUnitSlug = activeUnitSlug || inferredUnitSlug
  const activeGroup = unitGroups.find((g) => g.slug === currentUnitSlug)

  useEffect(() => {
    const units = unitGroups.filter((g) => g.unitDoc)
    if (!units.length) return
    let active = true
    Promise.all(
      units.map(async (g) => {
        const params = new URLSearchParams({
          limit: '0',
          'where[categories][in]': String(g.unitDoc!.id),
        })
        if (currentProductId != null) {
          params.set('where[id][not_equals]', String(currentProductId))
        }
        const res = await fetch(`/api/products?${params.toString()}`, { credentials: 'include' })
        if (!res.ok) return [g.slug, 0] as const
        const data = (await res.json()) as { totalDocs?: number }
        return [g.slug, typeof data.totalDocs === 'number' ? data.totalDocs : 0] as const
      }),
    )
      .then((entries) => {
        if (!active) return
        setUnitCounts(Object.fromEntries(entries))
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [unitGroups, currentProductId])

  const activeUnitCount = activeGroup ? (unitCounts[activeGroup.slug] ?? 0) : 0
  const activeUnitFull = !!activeGroup?.unitDoc && activeUnitCount >= MAX_PRODUCTS_PER_UNIT

  useEffect(() => {
    const subs = activeGroup?.subcategories ?? []
    if (!subs.length) return
    let active = true
    Promise.all(
      subs.map(async (sub) => {
        const params = new URLSearchParams({
          limit: '0',
          'where[categories][in]': String(sub.id),
        })
        if (currentProductId != null) {
          params.set('where[id][not_equals]', String(currentProductId))
        }
        const res = await fetch(`/api/products?${params.toString()}`, { credentials: 'include' })
        if (!res.ok) return [String(sub.id), 0] as const
        const data = (await res.json()) as { totalDocs?: number }
        return [String(sub.id), typeof data.totalDocs === 'number' ? data.totalDocs : 0] as const
      }),
    )
      .then((entries) => {
        if (!active) return
        setSubCounts((prev) => ({ ...prev, ...Object.fromEntries(entries) }))
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [activeGroup, currentProductId])

  const selectedSubCount = activeGroup
    ? activeGroup.subcategories.filter((sub) => selectedKeySet.has(String(sub.id))).length
    : 0

  function handleUnitChange(nextSlug: string) {
    setActiveUnitSlug(nextSlug)
    if (!nextSlug) {
      setValue([])
      return
    }
    const nextGroup = unitGroups.find((g) => g.slug === nextSlug)
    if (!nextGroup) return
    const keepIds = selectedIds.filter((id) => {
      const key = String(id)
      return nextGroup.subcategories.some((sub) => String(sub.id) === key)
    })
    if (nextGroup.unitDoc && !keepIds.some((id) => String(id) === String(nextGroup.unitDoc!.id))) {
      setValue([nextGroup.unitDoc.id, ...keepIds])
    } else {
      setValue(keepIds)
    }
  }

  function toggleSubcategory(id: number | string) {
    const key = String(id)
    let nextIds: Array<number | string>
    if (selectedKeySet.has(key)) {
      nextIds = selectedIds.filter((item) => String(item) !== key)
    } else {
      nextIds = [...selectedIds, id]
    }
    if (activeGroup?.unitDoc && !nextIds.some((item) => String(item) === String(activeGroup.unitDoc!.id))) {
      nextIds = [activeGroup.unitDoc.id, ...nextIds]
    }
    setValue(nextIds)
  }

  return (
    <div className="field-type product-categories-field">
      <div className="product-images-head">
        <label className="field-label" htmlFor="product-unit-select">
          Units &amp; subcategories <span className="required">*</span>
        </label>
        <span className="product-images-count">
          {selectedSubCount} {selectedSubCount === 1 ? 'subcategory' : 'subcategories'} selected
        </span>
      </div>
      <p className="field-description">
        Choose a Unit (automatically included for All furniture &amp; Unit pages), then select at
        least one subcategory below.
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
            onChange={(e) => handleUnitChange(e.target.value)}
          >
            <option value="">Select a Unit…</option>
            {unitGroups.map((group) => {
              const count = unitCounts[group.slug]
              const suffix =
                group.unitDoc && typeof count === 'number'
                  ? ` (${count}/${MAX_PRODUCTS_PER_UNIT}${count >= MAX_PRODUCTS_PER_UNIT ? ' · Full' : ''})`
                  : ''
              return (
                <option key={group.slug} value={group.slug}>
                  {group.title}
                  {suffix}
                </option>
              )
            })}
          </select>

          {activeGroup && (
            <div className="product-category-section">
              <div className="product-category-section-head">
                <strong>{activeGroup.title}</strong>
                <span>
                  {activeGroup.unitDoc
                    ? `${activeUnitCount} / ${MAX_PRODUCTS_PER_UNIT} products used`
                    : 'Required: pick at least 1 subcategory'}
                </span>
              </div>
              {activeUnitFull && (
                <p className="product-images-error" style={{ marginBottom: '10px' }}>
                  This unit already has the maximum of {MAX_PRODUCTS_PER_UNIT} products. Delete an
                  existing product in {activeGroup.title} before adding another.
                </p>
              )}
              {activeGroup.unitDoc && (
                <div className="product-category-pills" style={{ marginBottom: '10px' }}>
                  <span className="product-category-pill is-selected" aria-label="Unit included">
                    <span className="product-category-check" aria-hidden="true">
                      <Lock size={11} />
                    </span>
                    <span>All {activeGroup.title} (Mandatory)</span>
                  </span>
                </div>
              )}
              {activeGroup.subcategories.length ? (
                <div className="product-category-pills">
                  {activeGroup.subcategories.map((cat) => {
                    const checked = selectedKeySet.has(String(cat.id))
                    const subCount = subCounts[String(cat.id)]
                    const isSubFull =
                      typeof subCount === 'number' && subCount >= MAX_PRODUCTS_PER_SUBCATEGORY
                    const disabled = isSubFull && !checked
                    return (
                      <button
                        type="button"
                        key={cat.id}
                        className={'product-category-pill' + (checked ? ' is-selected' : '')}
                        aria-pressed={checked}
                        disabled={disabled}
                        style={disabled ? { opacity: 0.5, cursor: 'not-allowed' } : undefined}
                        onClick={() => toggleSubcategory(cat.id)}
                      >
                        <span className="product-category-check" aria-hidden="true">
                          {checked && <Check size={13} />}
                        </span>
                        <span>
                          {cat.title}
                          {typeof subCount === 'number'
                            ? ` (${subCount}/${MAX_PRODUCTS_PER_SUBCATEGORY}${isSubFull ? ' · Full' : ''})`
                            : ''}
                        </span>
                      </button>
                    )
                  })}
                </div>
              ) : (
                <p className="product-category-empty">No subcategories in this unit yet.</p>
              )}
              {selectedSubCount === 0 && (
                <p className="product-images-error">
                  Please select at least one subcategory for {activeGroup.title}.
                </p>
              )}
            </div>
          )}
        </div>
      )}
      {showError && errorMessage && <p className="product-images-error">{errorMessage}</p>}
    </div>
  )
}
