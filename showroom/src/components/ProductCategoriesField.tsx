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

const ROOM_SLUGS = new Set(['living-room', 'bedroom', 'dining-room', 'office-seating'])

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

function isRoomCategory(cat: CategoryDoc): boolean {
  if (ROOM_SLUGS.has(cat.slug)) return true
  if (cat.parent && typeof cat.parent === 'object' && cat.parent.slug && ROOM_SLUGS.has(cat.parent.slug)) {
    return true
  }
  return /\b(room|office)\b/i.test(cat.title)
}

export function ProductCategoriesField() {
  const { value, setValue, showError, errorMessage } = useField<unknown>({ path: 'categories' })
  const [categories, setCategories] = useState<CategoryDoc[]>([])
  const [loading, setLoading] = useState(true)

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

  const { roomCategories, collectionCategories } = useMemo(() => {
    const rooms: CategoryDoc[] = []
    const collections: CategoryDoc[] = []
    for (const cat of categories) {
      if (isRoomCategory(cat)) rooms.push(cat)
      else collections.push(cat)
    }
    return { roomCategories: rooms, collectionCategories: collections }
  }, [categories])

  function toggle(id: number | string) {
    const key = String(id)
    if (selectedKeySet.has(key)) {
      setValue(selectedIds.filter((item) => String(item) !== key))
    } else {
      setValue([...selectedIds, id])
    }
  }

  function renderGroup(title: string, hint: string, items: CategoryDoc[]) {
    return (
      <div className="product-category-section">
        <div className="product-category-section-head">
          <strong>{title}</strong>
          <span>{hint}</span>
        </div>
        {loading ? (
          <p className="product-category-empty">Loading options…</p>
        ) : items.length ? (
          <div className="product-category-pills">
            {items.map((cat) => {
              const checked = selectedKeySet.has(String(cat.id))
              const parentTitle =
                cat.parent && typeof cat.parent === 'object' ? cat.parent.title : undefined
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
                  <span>{parentTitle ? `${parentTitle} — ${cat.title}` : cat.title}</span>
                </button>
              )
            })}
          </div>
        ) : (
          <p className="product-category-empty">No categories in this section yet.</p>
        )}
      </div>
    )
  }

  return (
    <div className="field-type product-categories-field">
      <div className="product-images-head">
        <label className="field-label">
          Product categories <span className="required">*</span>
        </label>
        <span className="product-images-count">{selectedIds.length} selected</span>
      </div>
      <p className="field-description">
        Choose from Shop by room and Furniture collections. Selected options appear directly in
        those matching sections on the website.
      </p>
      <div className="product-category-sections">
        {renderGroup('1. Shop by room', 'Living Room, Bedroom, Dining Room, Office…', roomCategories)}
        {renderGroup(
          '2. Furniture collections',
          'Sofas, Wardrobes, Wooden Furniture, Dressing Tables…',
          collectionCategories,
        )}
      </div>
      {showError && errorMessage && <p className="product-images-error">{errorMessage}</p>}
    </div>
  )
}
