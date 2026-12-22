'use client'

import { useEffect, useRef, useState } from 'react'
import { useField, useForm, useListDrawer } from '@payloadcms/ui'
import { ImagePlus, Images, Trash2, Upload } from 'lucide-react'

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
      .trim() || 'Homepage banner photograph'
  )
}

export function FirstPageSliderToggle() {
  const { value, setValue } = useField<string>({ path: 'tags' })
  const checked = value === 'hero-slider'

  return (
    <div className="field-type checkbox">
      <div className="checkbox-input">
        <label style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={checked}
            onChange={(e) => setValue(e.target.checked ? 'hero-slider' : '')}
            style={{ width: '18px', height: '18px', accentColor: '#3b291e', cursor: 'pointer' }}
          />
          <span className="field-label" style={{ margin: 0 }}>
            Show in homepage banner slider (first page)
          </span>
        </label>
      </div>
    </div>
  )
}

export function FirstPageImageUpload() {
  const { value, setValue } = useField<unknown>({ path: 'image' })
  const { setModified } = useForm()
  const imageId = extractId(value)

  const [media, setMedia] = useState<MediaDoc | null>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [dragOver, setDragOver] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const sessionUploadedRef = useRef<string | null>(null)

  const [ListDrawer, ListDrawerToggler, { closeDrawer }] = useListDrawer({
    collectionSlugs: ['media'],
  })

  useEffect(() => {
    if (imageId == null) {
      setMedia(null)
      return
    }
    if (media && String(media.id) === String(imageId)) return
    let active = true
    fetch(`/api/media/${imageId}?depth=0`, { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return
        setMedia(data as MediaDoc)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [imageId, media])

  async function uploadFile(fileList: FileList | File[] | null) {
    if (!fileList || !fileList.length) return
    const file = Array.from(fileList).find((f) => f.type.startsWith('image/'))
    if (!file) return
    if (file.size > MAX_IMAGE_BYTES) {
      setError(`Each image must be 500 KB or smaller. Too large: ${file.name}.`)
      if (inputRef.current) inputRef.current.value = ''
      return
    }
    setError(null)
    setUploading(true)
    try {
      const form = new FormData()
      form.append('_payload', JSON.stringify({ alt: cleanLabel(file.name), mediaGroup: 'Banner' }))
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
      sessionUploadedRef.current = String(doc.id)
      setMedia(doc)
      setValue(doc.id)
      setModified(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload image.')
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  function removeImage() {
    const removed = imageId != null ? String(imageId) : null
    setMedia(null)
    setValue(null)
    setModified(true)
    if (removed && sessionUploadedRef.current === removed) {
      sessionUploadedRef.current = null
      void fetch(`/api/media/${removed}`, { method: 'DELETE', credentials: 'include' }).catch(
        () => {},
      )
    }
  }

  const src = media?.sizes?.card?.url || media?.url

  return (
    <div className="field-type product-images-field">
      <div className="product-images-head">
        <label className="field-label" htmlFor="first-page-image-input">
          Banner image
        </label>
        <span className="product-images-count">{imageId != null ? '1 / 1 selected' : '0 / 1 selected'}</span>
      </div>
      <p className="field-description">
        Upload a landscape banner photograph (max 500 KB). Removing or deleting this item never
        deletes any product.
      </p>

      {imageId != null && (
        <div className="product-images-grid">
          <div className="product-image-tile">
            <span className="product-image-badge is-main">Banner</span>
            <div className="product-image-thumb">
              {src ? <img src={src} alt={media?.alt || 'First page banner image'} /> : <span>Loading…</span>}
            </div>
            <div className="product-image-actions">
              <button
                type="button"
                className="is-remove"
                aria-label="Remove banner image"
                onClick={removeImage}
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        </div>
      )}

      {imageId == null && (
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
            void uploadFile(e.dataTransfer.files)
          }}
        >
          <input
            ref={inputRef}
            id="first-page-image-input"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            className="product-images-input"
            onChange={(e) => void uploadFile(e.target.files)}
          />
          <div className="product-images-drop-actions">
            <button
              type="button"
              className="product-images-upload-btn"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
            >
              <Upload size={16} aria-hidden="true" />
              {uploading ? 'Uploading…' : 'Select banner image'}
            </button>
            <ListDrawerToggler className="product-images-pick-btn">
              <Images size={15} aria-hidden="true" />
              Choose from existing
            </ListDrawerToggler>
          </div>
          <span className="product-images-hint">
            <ImagePlus size={14} aria-hidden="true" />
            Or drag and drop an image here (max 500 KB)
          </span>
        </div>
      )}

      {error && <p className="product-images-error">{error}</p>}

      <ListDrawer
        onSelect={({ doc }) => {
          if (doc && 'id' in doc) {
            const mediaDoc = doc as unknown as MediaDoc
            setMedia(mediaDoc)
            setValue(mediaDoc.id)
            setModified(true)
          }
          closeDrawer()
        }}
      />
    </div>
  )
}
