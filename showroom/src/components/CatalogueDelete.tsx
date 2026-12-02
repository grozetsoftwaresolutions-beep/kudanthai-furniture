'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useDocumentInfo, useListQuery } from '@payloadcms/ui'
import { Trash2, X } from 'lucide-react'
import type { DefaultCellComponentProps } from 'payload'

function DeleteConfirmDialog({
  open,
  title,
  kind,
  deleting,
  error,
  onCancel,
  onConfirm,
}: {
  open: boolean
  title: string
  kind: 'product' | 'category'
  deleting: boolean
  error: string | null
  onCancel: () => void
  onConfirm: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      className="delete-confirm-dialog"
      aria-labelledby="delete-confirm-title"
      onCancel={(e) => {
        e.preventDefault()
        if (!deleting) onCancel()
      }}
      onClick={(e) => {
        if (e.target === ref.current && !deleting) onCancel()
      }}
    >
      <div className="delete-confirm-box">
        <div className="delete-confirm-head">
          <h2 id="delete-confirm-title">Delete {kind}?</h2>
          <button
            type="button"
            className="delete-confirm-x"
            aria-label="Close confirmation"
            disabled={deleting}
            onClick={onCancel}
          >
            <X size={18} />
          </button>
        </div>
        <p className="delete-confirm-copy">
          Are you sure you want to permanently delete{' '}
          <strong>{title || `this ${kind}`}</strong>? This action cannot be undone.
        </p>
        {error && <p className="delete-confirm-error">{error}</p>}
        <div className="delete-confirm-actions">
          <button
            type="button"
            className="delete-cancel-btn"
            disabled={deleting}
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            type="button"
            className="delete-submit-btn"
            disabled={deleting}
            onClick={onConfirm}
          >
            <Trash2 size={15} aria-hidden="true" />
            {deleting ? 'Deleting…' : 'Confirm Delete'}
          </button>
        </div>
      </div>
    </dialog>
  )
}

async function performDelete(collectionSlug: string, id: number | string) {
  const res = await fetch(`/api/${collectionSlug}/${id}`, {
    method: 'DELETE',
    credentials: 'include',
  })
  if (res.ok) return
  let message = `Could not delete record (${res.status}).`
  try {
    const body = (await res.json()) as { errors?: Array<{ message?: string }>; message?: string }
    message = body.errors?.[0]?.message || body.message || message
  } catch {
    // Fallback to HTTP status message.
  }
  throw new Error(message)
}

export function EditDeleteButton() {
  const router = useRouter()
  const { id, collectionSlug, hasDeletePermission, title } = useDocumentInfo()
  const [open, setOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!id || hasDeletePermission === false) return null
  if (collectionSlug !== 'products' && collectionSlug !== 'categories') return null

  const slug = collectionSlug
  const kind = slug === 'products' ? 'product' : 'category'

  async function handleConfirm() {
    setDeleting(true)
    setError(null)
    try {
      await performDelete(slug, id!)
      setOpen(false)
      router.push(`/admin/collections/${slug}`)
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete.')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <>
      <button
        type="button"
        className="delete-trigger"
        onClick={() => {
          setError(null)
          setOpen(true)
        }}
      >
        <Trash2 size={15} aria-hidden="true" />
        Delete {kind}
      </button>
      {open && (
        <DeleteConfirmDialog
          open={open}
          title={title || ''}
          kind={kind}
          deleting={deleting}
          error={error}
          onCancel={() => setOpen(false)}
          onConfirm={() => void handleConfirm()}
        />
      )}
    </>
  )
}

export function RowDeleteCell({ collectionSlug, rowData }: DefaultCellComponentProps) {
  const router = useRouter()
  const { refineListData } = useListQuery()
  const [open, setOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const id = rowData?.id as number | string | undefined
  if (!id || (collectionSlug !== 'products' && collectionSlug !== 'categories')) return null

  const kind = collectionSlug === 'products' ? 'product' : 'category'
  const label = typeof rowData.title === 'string' && rowData.title ? rowData.title : ''

  async function handleConfirm() {
    setDeleting(true)
    setError(null)
    try {
      await performDelete(collectionSlug, id!)
      setOpen(false)
      await refineListData({})
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete.')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <>
      <button
        type="button"
        className="delete-row-btn"
        aria-label={`Delete ${label || kind}`}
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
          setError(null)
          setOpen(true)
        }}
      >
        <Trash2 size={14} aria-hidden="true" />
        Delete
      </button>
      {open && (
        <DeleteConfirmDialog
          open={open}
          title={label}
          kind={kind}
          deleting={deleting}
          error={error}
          onCancel={() => setOpen(false)}
          onConfirm={() => void handleConfirm()}
        />
      )}
    </>
  )
}
