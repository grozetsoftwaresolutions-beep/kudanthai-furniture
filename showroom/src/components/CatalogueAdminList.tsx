'use client'

import { DefaultListView, useListDrawerContext } from '@payloadcms/ui'
import { Plus } from 'lucide-react'
import Link from 'next/link'
import type { ListViewClientProps } from 'payload'

export function CatalogueAdminList(props: ListViewClientProps) {
  const { isInDrawer } = useListDrawerContext()
  const {
    beforeActions,
    BeforeListTable,
    collectionSlug,
    hasCreatePermission,
    newDocumentURL,
    viewType,
  } = props
  if (!hasCreatePermission || !newDocumentURL || isInDrawer || viewType === 'trash') {
    return <DefaultListView {...props} />
  }

  const label =
    collectionSlug === 'products'
      ? 'Add product'
      : collectionSlug === 'gallery'
        ? 'Add first page image'
        : 'Add category'
  const action = (
    <Link className="catalogue-add" href={newDocumentURL}>
      <Plus size={16} aria-hidden="true" />
      {label}
    </Link>
  )
  const columnState = props.columnState?.filter(
    (col) => col.accessor !== '_status' && col.accessor !== 'updatedAt',
  )
  return (
    <DefaultListView
      {...props}
      columnState={columnState}
      beforeActions={[
        <span key="catalogue-add" className="catalogue-add-inline">
          {action}
        </span>,
        ...(beforeActions || []),
      ]}
      BeforeListTable={
        <>
          {BeforeListTable}
          <div className="catalogue-add-mobile">{action}</div>
        </>
      }
    />
  )
}
