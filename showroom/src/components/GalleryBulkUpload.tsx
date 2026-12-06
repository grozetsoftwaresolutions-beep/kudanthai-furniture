'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Check, ImagePlus, Pencil, Trash2, Upload, X } from 'lucide-react'

type MediaItem = {
  id: string | number
  alt?: string
  caption?: string
  url?: string
  sizes?: { card?: { url?: string } }
}

const MAX_IMAGE_BYTES = 500 * 1024

function cleanLabel(filename: string) {
  return (
    filename
      .replace(/\.[^.]+$/, '')
      .replace(/[_-]+/g, ' ')
      .trim() || 'Showroom photograph'
  )
}

export function GalleryBulkUpload() {
  const router = useRouter()
  const [items, setItems] = useState<MediaItem[]>([])
  const [loadingList, setLoadingList] = useState(true)

  const [heading, setHeading] = useState('')
  const [uploading, setUploading] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [dragOver, setDragOver] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const [editingKey, setEditingKey] = useState<string | null>(null)
  const [editHeadingValue, setEditHeadingValue] = useState('')
  const [editUploading, setEditUploading] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null)
  const editInputRef = useRef<HTMLInputElement>(null)

  const loadGallery = useCallback(async () => {
    try {
      const res = await fetch('/api/media?limit=200&depth=0&sort=createdAt', {
        credentials: 'include',
      })
      if (!res.ok) return
      const data = (await res.json()) as { docs?: MediaItem[] }
      if (Array.isArray(data.docs)) {
        setItems(data.docs)
      }
    } finally {
      setLoadingList(false)
    }
  }, [])

  useEffect(() => {
    void loadGallery()
  }, [loadGallery])

  const groups = useMemo(() => {
    const list: Array<{ key: string; heading: string; docs: MediaItem[] }> = []
    const map = new Map<string, MediaItem[]>()
    for (const doc of items) {
      const h = typeof doc.caption === 'string' ? doc.caption.trim() : ''
      if (!h) continue
      const key = h.toLowerCase()
      let bucket = map.get(key)
      if (!bucket) {
        bucket = []
        map.set(key, bucket)
        list.push({ key, heading: h, docs: bucket })
      }
      bucket.push(doc)
    }
    return list
  }, [items])

  async function uploadToHeading(
    targetHeading: string,
    fileList: FileList | File[] | null,
    setProgress: (msg: string | null) => void,
  ) {
    if (!fileList) return 0
    const files = Array.from(fileList).filter((file) => file.type.startsWith('image/'))
    if (!files.length) return 0
    const oversized = files.filter((file) => file.size > MAX_IMAGE_BYTES)
    if (oversized.length) {
      throw new Error(
        `Each image must be 500 KB or smaller. Too large: ${oversized.map((f) => f.name).join(', ')}.`,
      )
    }
    let count = 0
    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      setProgress(`Uploading ${i + 1} of ${files.length}…`)
      const form = new FormData()
      form.append(
        '_payload',
        JSON.stringify({
          alt: cleanLabel(file.name),
          caption: targetHeading,
          mediaGroup: 'Gallery',
        }),
      )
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
      count++
    }
    return count
  }

  async function handleCreateUpload(fileList: FileList | File[] | null) {
    if (!fileList) return
    const trimmed = heading.trim()
    if (!trimmed) {
      setError('Please enter a Gallery heading first (for example: Manufacturing or Showroom).')
      setSuccess(null)
      return
    }
    setError(null)
    setSuccess(null)
    try {
      const count = await uploadToHeading(trimmed, fileList, setUploading)
      if (count > 0) {
        setSuccess(`Uploaded ${count} ${count === 1 ? 'photo' : 'photos'} under "${trimmed}".`)
        await loadGallery()
        router.refresh()
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload photos.')
    } finally {
      setUploading(null)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  async function handleRenameHeading(group: { key: string; heading: string; docs: MediaItem[] }) {
    const nextName = editHeadingValue.trim()
    if (!nextName) {
      setError('Heading name cannot be empty.')
      return
    }
    if (nextName === group.heading) {
      setEditingKey(null)
      return
    }
    setError(null)
    setBusyId(group.key)
    try {
      for (const doc of group.docs) {
        const res = await fetch(`/api/media/${doc.id}`, {
          method: 'PATCH',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ caption: nextName }),
        })
        if (!res.ok) throw new Error('Could not rename heading.')
      }
      setSuccess(`Updated heading to "${nextName}".`)
      setEditingKey(nextName.toLowerCase())
      await loadGallery()
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to rename heading.')
    } finally {
      setBusyId(null)
    }
  }

  async function handleDeletePhoto(docId: string | number) {
    setError(null)
    setBusyId(String(docId))
    try {
      const res = await fetch(`/api/media/${docId}`, {
        method: 'DELETE',
        credentials: 'include',
      })
      if (!res.ok) throw new Error('Could not delete photo.')
      await loadGallery()
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete photo.')
    } finally {
      setBusyId(null)
    }
  }

  async function handleDeleteHeading(group: { key: string; heading: string; docs: MediaItem[] }) {
    setError(null)
    setBusyId(group.key)
    try {
      for (const doc of group.docs) {
        const res = await fetch(`/api/media/${doc.id}`, {
          method: 'DELETE',
          credentials: 'include',
        })
        if (!res.ok) throw new Error('Could not delete all photos in this heading.')
      }
      setConfirmDeleteKey(null)
      if (editingKey === group.key) setEditingKey(null)
      setSuccess(`Deleted "${group.heading}".`)
      await loadGallery()
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete heading.')
    } finally {
      setBusyId(null)
    }
  }

  async function handleEditUpload(
    group: { key: string; heading: string; docs: MediaItem[] },
    fileList: FileList | File[] | null,
  ) {
    if (!fileList) return
    setError(null)
    try {
      const count = await uploadToHeading(group.heading, fileList, setEditUploading)
      if (count > 0) {
        setSuccess(`Added ${count} ${count === 1 ? 'photo' : 'photos'} to "${group.heading}".`)
        await loadGallery()
        router.refresh()
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload photos.')
    } finally {
      setEditUploading(null)
      if (editInputRef.current) editInputRef.current.value = ''
    }
  }

  return (
    <div className="gallery-manager">
      <section className="gallery-bulk-card" aria-label="Add Gallery Heading and Photos">
        <div className="gallery-bulk-head">
          <h2>Add Gallery Heading &amp; Photos</h2>
          <p>Enter a heading (mandatory), then upload multiple photos below it.</p>
        </div>

        <div className="gallery-bulk-field">
          <label htmlFor="gallery-heading-input">
            Heading <span className="required">*</span>
          </label>
          <input
            id="gallery-heading-input"
            type="text"
            value={heading}
            onChange={(e) => {
              setHeading(e.target.value)
              if (error) setError(null)
            }}
            placeholder="e.g. Manufacturing, Showroom, Custom Sofas…"
          />
        </div>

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
            void handleCreateUpload(e.dataTransfer.files)
          }}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            multiple
            className="product-images-input"
            onChange={(e) => void handleCreateUpload(e.target.files)}
          />
          <button
            type="button"
            className="product-images-upload-btn"
            disabled={!!uploading}
            onClick={() => inputRef.current?.click()}
          >
            <Upload size={16} aria-hidden="true" />
            {uploading || 'Select multiple photos'}
          </button>
          <span className="product-images-hint">
            <ImagePlus size={14} aria-hidden="true" />
            Or drag and drop multiple photos under this heading (max 500 KB per image)
          </span>
        </div>

        {error && <p className="product-images-error">{error}</p>}
        {success && <p className="gallery-bulk-success">{success}</p>}
      </section>

      <section className="gallery-headings-card" aria-label="Gallery Headings">
        <div className="gallery-headings-top">
          <h3>Gallery Headings</h3>
          <span>{groups.length} {groups.length === 1 ? 'heading' : 'headings'}</span>
        </div>

        {loadingList ? (
          <p className="product-category-empty">Loading gallery headings…</p>
        ) : !groups.length ? (
          <p className="product-category-empty">
            No gallery headings yet. Add a heading and upload photos above.
          </p>
        ) : (
          <div className="gallery-headings-list">
            {groups.map((group) => {
              const isEditing = editingKey === group.key
              const isConfirmingDelete = confirmDeleteKey === group.key
              return (
                <div className="gallery-heading-item" key={group.key}>
                  <div className="gallery-heading-row">
                    <div className="gallery-heading-info">
                      <strong>{group.heading}</strong>
                      <span>
                        {group.docs.length} {group.docs.length === 1 ? 'photo' : 'photos'}
                      </span>
                    </div>
                    <div className="row-actions-group">
                      <button
                        type="button"
                        className="edit-row-btn"
                        aria-label={`Edit ${group.heading}`}
                        title="Edit heading & photos"
                        onClick={() => {
                          if (isEditing) {
                            setEditingKey(null)
                          } else {
                            setEditingKey(group.key)
                            setEditHeadingValue(group.heading)
                            setConfirmDeleteKey(null)
                          }
                        }}
                      >
                        {isEditing ? <X size={14} /> : <Pencil size={14} />}
                      </button>
                      <button
                        type="button"
                        className="delete-row-btn"
                        aria-label={`Delete ${group.heading}`}
                        title="Delete heading"
                        disabled={busyId === group.key}
                        onClick={() => {
                          setConfirmDeleteKey(isConfirmingDelete ? null : group.key)
                        }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  {isConfirmingDelete && (
                    <div className="gallery-confirm-bar">
                      <span>
                        Delete <strong>{group.heading}</strong> and its {group.docs.length} photos?
                      </span>
                      <div className="row-actions-group">
                        <button
                          type="button"
                          className="delete-cancel-btn"
                          disabled={busyId === group.key}
                          onClick={() => setConfirmDeleteKey(null)}
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          className="delete-submit-btn"
                          disabled={busyId === group.key}
                          onClick={() => void handleDeleteHeading(group)}
                        >
                          {busyId === group.key ? 'Deleting…' : 'Confirm Delete'}
                        </button>
                      </div>
                    </div>
                  )}

                  {isEditing && (
                    <div className="gallery-editor-panel">
                      <div className="gallery-rename-row">
                        <input
                          type="text"
                          value={editHeadingValue}
                          onChange={(e) => setEditHeadingValue(e.target.value)}
                          aria-label="Heading name"
                        />
                        <button
                          type="button"
                          className="gallery-save-btn"
                          disabled={busyId === group.key}
                          onClick={() => void handleRenameHeading(group)}
                        >
                          <Check size={14} />
                          {busyId === group.key ? 'Saving…' : 'Save name'}
                        </button>
                      </div>

                      <div className="gallery-editor-thumbs">
                        {group.docs.map((doc) => {
                          const src = doc.sizes?.card?.url || doc.url
                          return (
                            <div className="gallery-editor-thumb" key={doc.id}>
                              {src && <img src={src} alt={doc.alt || group.heading} />}
                              <button
                                type="button"
                                className="gallery-thumb-del"
                                aria-label="Delete photo"
                                title="Delete photo"
                                disabled={busyId === String(doc.id)}
                                onClick={() => void handleDeletePhoto(doc.id)}
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          )
                        })}
                      </div>

                      <div className="gallery-editor-upload">
                        <input
                          ref={editInputRef}
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/avif"
                          multiple
                          className="product-images-input"
                          onChange={(e) => void handleEditUpload(group, e.target.files)}
                        />
                        <button
                          type="button"
                          className="product-images-pick-btn"
                          disabled={!!editUploading}
                          onClick={() => editInputRef.current?.click()}
                        >
                          <Upload size={15} />
                          {editUploading || 'Add more photos to this heading'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
