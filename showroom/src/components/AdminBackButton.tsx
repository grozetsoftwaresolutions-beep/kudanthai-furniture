'use client'

import { ArrowLeft } from 'lucide-react'
import { usePathname, useRouter } from 'next/navigation'

function fallbackAdminPath(pathname: string) {
  const parts = pathname.split('/').filter(Boolean)
  // e.g. /admin/collections/products/create -> /admin/collections/products
  if (parts[1] === 'collections' && parts.length >= 4) {
    return `/admin/collections/${parts[2]}`
  }
  return '/admin'
}

export function AdminBackButton() {
  const pathname = usePathname()
  const router = useRouter()

  if (!pathname || pathname === '/admin' || pathname === '/admin/login') {
    return null
  }

  return (
    <button
      type="button"
      className="admin-back-btn"
      aria-label="Back"
      onClick={() => router.push(fallbackAdminPath(pathname))}
    >
      <ArrowLeft size={16} aria-hidden="true" />
      <span>Back</span>
    </button>
  )
}
