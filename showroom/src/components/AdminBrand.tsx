import { AdminBackButton } from './AdminBackButton'

export function AdminIcon() {
  return (
    <img
      className="admin-mark"
      src="/images/logo-mark.webp"
      alt="Kudanthai Furniture"
      width="42"
      height="28"
    />
  )
}
function AdminWordmark({ href }: { href: string }) {
  return (
    <a href={href} className="admin-brand__link" aria-label="Kudanthai Furniture">
      <img src="/images/logo-mark.webp" alt="" width="60" height="40" />
      <span>
        Kudanthai<small>Furniture</small>
        <small className="admin-brand-sub">Sales and Manufacturer</small>
      </span>
    </a>
  )
}
export function AdminBrand() {
  return (
    <div className="admin-brand">
      <AdminWordmark href="/" />
      <h1>Showroom sign in</h1>
    </div>
  )
}
export function AdminMasthead() {
  return (
    <div className="admin-masthead">
      <AdminWordmark href="/admin" />
      <div className="admin-masthead-actions">
        <AdminBackButton />
        <a className="admin-storefront-link" href="/">
          View showroom
        </a>
      </div>
    </div>
  )
}
export function AdminNavBrand() {
  return (
    <div className="admin-nav-brand">
      <AdminWordmark href="/admin" />
      <a className="admin-nav-home" href="/admin">
        Dashboard
      </a>
    </div>
  )
}
