'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useForm, useFormFields, useListDrawer } from '@payloadcms/ui'
import { ArrowLeft, ArrowRight, ImagePlus, Images, Trash2, Upload } from 'lucide-react'

const MAX_IMAGES = 4
const MAX_IMAGE_BYTES = 500 * 1024

type MediaDoc = {
  id: number | string
  alt?: string
  filename?: string
  url?: string
  sizes?: { card?: { url?: string } }
}

function extractId(value: unknown): number | string | null {
  if (typeof value === 'number' || typeof value === 'string') return value === '' ? null : value
  if (typeof value === 'object' && value !== null && 'id' in value) {
    const id = (value as { id?: unknown }).id
    return typeof id === 'number' || typeof id === 'string' ? id : null
  }
  return null
}

function cleanLabel(filename: string) {
  return (
    filename
      .replace(/\.[^.]+$/, '')
      .replace(/[_-]+/g, ' ')
      .trim() || 'Product photograph'
  )
}

export function NoopField() {
  return null
}

export function ProductImagesField() {
  const { addFieldRow, dispatchFields, removeFieldRow, setModified } = useForm()
  const [mainId, extraIds, photoRowCount] = useFormFields(([fields]) => {
    const main = extractId(fields.image?.value)
    const count = Array.isArray(fields.photos?.rows) ? fields.photos.rows.length : 0
    const extras: Array<number | string> = []
    for (let i = 0; i < count; i++) {
      const id = extractId(fields[`photos.${i}.image`]?.value)
      if (id != null) extras.push(id)
    }
    return [main, extras, count] as const
  })

  const ids = useMemo(
    () => [mainId, ...extraIds].filter((id): id is number | string => id != null).slice(0, MAX_IMAGES),
    [mainId, extraIds],
  )

  const [mediaMap, setMediaMap] = useState<Record<string, MediaDoc>>({})
  const [uploading, setUploading] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [dragOver, setDragOver] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const sessionUploadedRef = useRef<Set<string>>(new Set())

  const [ListDrawer, ListDrawerToggler, { closeDrawer }] = useListDrawer({
    collectionSlugs: ['media'],
  })

  useEffect(() => {
    const missing = ids.filter((id) => !mediaMap[String(id)])
    if (!missing.length) return
    let active = true
    const params = new URLSearchParams({ limit: String(MAX_IMAGES), depth: '0' })
    for (const id of missing) params.append('where[id][in]', String(id))
    fetch(`/api/media?${params.toString()}`, { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.docs) return
        setMediaMap((prev) => {
          const next = { ...prev }
          for (const doc of data.docs as MediaDoc[]) next[String(doc.id)] = doc
          return next
        })
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [ids, mediaMap])

  function syncImages(nextIds: Array<number | string>) {
    const clipped = nextIds.slice(0, MAX_IMAGES)
    const nextMain = clipped[0] ?? null
    const nextExtras = clipped.slice(1)

    dispatchFields({ type: 'UPDATE', path: 'image', value: nextMain, valid: true })

    for (let i = photoRowCount - 1; i >= nextExtras.length; i--) {
      removeFieldRow({ path: 'photos', rowIndex: i })
    }
    for (let i = 0; i < nextExtras.length; i++) {
      const value = nextExtras[i]
      if (i < photoRowCount) {
        dispatchFields({ type: 'UPDATE', path: `photos.${i}.image`, value, valid: true })
      } else {
        addFieldRow({
          path: 'photos',
          rowIndex: i,
          schemaPath: 'products.photos',
          subFieldState: {
            image: { value, initialValue: value, valid: true },
          },
        })
      }
    }
    setModified(true)
  }

  async function uploadFiles(fileList: FileList | File[] | null) {
    if (!fileList) return
    const remaining = MAX_IMAGES - ids.length
    if (remaining <= 0) {
      setError(`You can upload up to ${MAX_IMAGES} images per product.`)
      return
    }
    const imageFiles = Array.from(fileList).filter((file) => file.type.startsWith('image/'))
    const oversized = imageFiles.filter((file) => file.size > MAX_IMAGE_BYTES)
    if (oversized.length) {
      setError(
        `Each image must be 500 KB or smaller. Too large: ${oversized.map((f) => f.name).join(', ')}.`,
      )
      if (inputRef.current) inputRef.current.value = ''
      return
    }
    const files = imageFiles.slice(0, remaining)
    if (!files.length) return

    setError(null)
    const uploaded: Array<number | string> = []
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        setUploading(`Uploading ${i + 1} of ${files.length}…`)
        const form = new FormData()
        form.append('_payload', JSON.stringify({ alt: cleanLabel(file.name), mediaGroup: 'Product' }))
        form.append('file', file, file.name)
        const res = await fetch('/api/media', {
          method: 'POST',
          credentials: 'include',
          body: form,
        })
        if (!res.ok) {
          const text = await res.text()
          throw new Error(text || `Upload failed (${res.status})`)
        }
        const { doc } = (await res.json()) as { doc: MediaDoc }
        sessionUploadedRef.current.add(String(doc.id))
        setMediaMap((prev) => ({ ...prev, [String(doc.id)]: doc }))
        uploaded.push(doc.id)
      }
      syncImages([...ids, ...uploaded])
    } catch (err) {
      if (uploaded.length) syncImages([...ids, ...uploaded])
      setError(err instanceof Error ? err.message : 'Failed to upload image.')
    } finally {
      setUploading(null)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  function moveImage(index: number, delta: -1 | 1) {
    const target = index + delta
    if (target < 0 || target >= ids.length) return
    const next = [...ids]
    ;[next[index], next[target]] = [next[target], next[index]]
    syncImages(next)
  }

  function removeImage(index: number) {
    const removedId = ids[index]
    const next = ids.filter((_, i) => i !== index)
    syncImages(next)
    if (removedId != null && sessionUploadedRef.current.has(String(removedId))) {
      sessionUploadedRef.current.delete(String(removedId))
      void fetch(`/api/media/${removedId}`, { method: 'DELETE', credentials: 'include' }).catch(
        () => {},
      )
    }
  }

  return (
    <div className="field-type product-images-field">
      <div className="product-images-head">
        <label className="field-label" htmlFor="product-images-input">
          Product images (up to {MAX_IMAGES})
        </label>
        <span className="product-images-count">
          {ids.length} / {MAX_IMAGES} selected
        </span>
      </div>
      <p className="field-description">
        Select up to {MAX_IMAGES} images at once. They stay in the exact order you select (image 1
        is the main photo).
      </p>

      {ids.length > 0 && (
        <div className="product-images-grid">
          {ids.map((id, index) => {
            const media = mediaMap[String(id)]
            const src = media?.sizes?.card?.url || media?.url
            return (
              <div className="product-image-tile" key={`${id}-${index}`}>
                <span className={'product-image-badge' + (index === 0 ? ' is-main' : '')}>
                  {index === 0 ? '1 · Main' : String(index + 1)}
                </span>
                <div className="product-image-thumb">
                  {src ? (
                    <img src={src} alt={media?.alt || `Product image ${index + 1}`} />
                  ) : (
                    <span>Loading…</span>
                  )}
                </div>
                <div className="product-image-actions">
                  <button
                    type="button"
                    aria-label={`Move image ${index + 1} left`}
                    disabled={index === 0}
                    onClick={() => moveImage(index, -1)}
                  >
                    <ArrowLeft size={14} />
                  </button>
                  <button
                    type="button"
                    aria-label={`Move image ${index + 1} right`}
                    disabled={index === ids.length - 1}
                    onClick={() => moveImage(index, 1)}
                  >
                    <ArrowRight size={14} />
                  </button>
                  <button
                    type="button"
                    className="is-remove"
                    aria-label={`Remove image ${index + 1}`}
                    onClick={() => removeImage(index)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {ids.length < MAX_IMAGES && (
        <div
          className={'product-images-dropzone' + (dragOver ? ' is-dragover' : '')}
          onDragOver={(e) => {
            e.preventDefault()
            setDragOver(true)
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault()
            setDragOver(false)
            void uploadFiles(e.dataTransfer.files)
          }}
        >
          <input
            ref={inputRef}
            id="product-images-input"
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/avif"
            className="product-images-input"
            onChange={(e) => void uploadFiles(e.target.files)}
          />
          <div className="product-images-drop-actions">
            <button
              type="button"
              className="product-images-upload-btn"
              disabled={!!uploading}
              onClick={() => inputRef.current?.click()}
            >
              <Upload size={16} aria-hidden="true" />
              {uploading || `Select up to ${MAX_IMAGES - ids.length} images`}
            </button>
            <ListDrawerToggler className="product-images-pick-btn">
              <Images size={15} aria-hidden="true" />
              Choose from existing
            </ListDrawerToggler>
          </div>
          <span className="product-images-hint">
            <ImagePlus size={14} aria-hidden="true" />
            Or drag and drop up to {MAX_IMAGES} images here (max 500 KB per image)
          </span>
        </div>
      )}

      {error && <p className="product-images-error">{error}</p>}

      <ListDrawer
        onSelect={({ doc }) => {
          if (doc && 'id' in doc && ids.length < MAX_IMAGES) {
            const mediaDoc = doc as unknown as MediaDoc
            setMediaMap((prev) => ({ ...prev, [String(mediaDoc.id)]: mediaDoc }))
            if (!ids.some((existing) => String(existing) === String(mediaDoc.id))) {
              syncImages([...ids, mediaDoc.id])
            }
          }
          closeDrawer()
        }}
      />
    </div>
  )
}
