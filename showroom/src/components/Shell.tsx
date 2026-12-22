'use client'
import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { Search, Menu, X, ChevronDown, ArrowUpRight } from 'lucide-react'
import { destination, photo, type Entry, type Settings } from '@/lib/design'
export function WhatsIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20.8 11.7a8.8 8.8 0 0 1-13.1 7.7l-4.9 1.3 1.3-4.7a8.9 8.9 0 1 1 16.7-4.3Z" />
      <path d="M8.3 7.2c-.5.1-1 .8-1 1.7.1 2.6 3.4 6.2 6.7 7 .8.2 1.7-.5 2-1.3l.1-.8-2.4-1.1-.9 1c-1.6-.8-2.7-1.7-3.4-3.2l.8-.9-1-2.4Z" />
    </svg>
  )
}
function WhatsAppBadgeIcon() {
  return (
    <svg width="30" height="30" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
      <path d="M16.04 4C9.42 4 4.04 9.38 4.04 16c0 2.11.55 4.17 1.6 5.99L4 28l6.18-1.62A11.96 11.96 0 0 0 16.04 28C22.66 28 28 22.62 28 16S22.66 4 16.04 4Zm0 21.82a9.9 9.9 0 0 1-5.05-1.38l-.36-.22-3.67.96.98-3.57-.24-.37A9.87 9.87 0 0 1 6.13 16c0-5.46 4.44-9.9 9.91-9.9 5.46 0 9.9 4.44 9.9 9.9 0 5.46-4.44 9.82-9.9 9.82Zm5.43-7.42c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.14-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.21 5.09 4.5.71.31 1.27.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z" />
    </svg>
  )
}
export function Brand({ s, footer = false }: { s: Settings; footer?: boolean }) {
  const logo = footer ? s.footerLogo || s.logo : s.logo
  return (
    <a className="brand" href="/" aria-label={s.name + ' home'}>
      <img
        src={logo?.url || '/images/logo-mark.webp'}
        alt=""
        className={logo ? 'custom-mark' : ''}
      />
      {!logo && (
        <span>
          {s.name.replace(/\sFurniture$/i, '')}
          <small>FURNITURE</small>
          <small className="brand-sub">SALES AND MANUFACTURER</small>
        </span>
      )}
    </a>
  )
}
export function Header({ s, cats }: { s: Settings; cats: Entry[] }) {
  const pathname = usePathname()
  const [overlay, setOverlay] = useState<'search' | 'menu' | null>(null),
    [closing, setClosing] = useState(false),
    [openMenu, setOpenMenu] = useState<string | null>(null)
  const modal = useRef<HTMLDialogElement>(null),
    group = useRef<HTMLDivElement>(null),
    closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const finishClose = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current)
      closeTimer.current = null
    }
    modal.current?.close()
    setClosing(false)
    setOverlay(null)
    document.body.style.overflow = ''
  }
  const openOverlay = (kind: 'search' | 'menu') => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current)
      closeTimer.current = null
    }
    setClosing(false)
    setOverlay(kind)
  }
  const requestClose = () => {
    if (!overlay || closing) return
    const prefersReduced =
      typeof window !== 'undefined' &&
      (window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        document.documentElement.dataset.motion === 'off')
    if (overlay && !prefersReduced) {
      setClosing(true)
      closeTimer.current = setTimeout(finishClose, 320)
    } else {
      finishClose()
    }
  }
  useEffect(() => {
    if (overlay) {
      if (!modal.current?.open) modal.current?.showModal()
      document.body.style.overflow = 'hidden'
    } else {
      modal.current?.close()
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [overlay])
  useEffect(() => {
    return () => {
      if (closeTimer.current) clearTimeout(closeTimer.current)
    }
  }, [])
  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (!group.current?.contains(e.target as Node)) setOpenMenu(null)
    }
    document.addEventListener('click', close)
    return () => document.removeEventListener('click', close)
  }, [])
  const links = s.nav.filter((l) => l.visible !== false)
  return (
    <>
      <header className="mast">
        {s.announcementVisible !== false && s.announcement && (
          <div className="announcement">{s.announcement}</div>
        )}
        <div className="wrap main-nav">
          <Brand s={s} />
          <nav
            className="desktop-nav"
            aria-label="Main navigation"
            ref={group}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setOpenMenu(null)
            }}
          >
            {links.map((l) => {
              const isManufacturing = l.href === '/manufacturing'
              const manufacturingLinks = [
                { label: 'Sofa Manufacturing', href: '/manufacturing' },
                {
                  label: 'Wooden Furnitures Manufacturing',
                  href: '/manufacturing/wooden-furniture',
                },
              ]
              const hasMenu = l.href === '/collections' || isManufacturing || !!l.children?.length
              const isOpen = openMenu === l.href
              return (
              <div
                className={'nav-entry ' + (hasMenu ? 'has-menu' : '')}
                key={l.label}
                onMouseEnter={() => {
                  if (hasMenu) setOpenMenu(l.href)
                }}
                onMouseLeave={() => {
                  if (hasMenu) setOpenMenu(null)
                }}
              >
                <a
                  className={
                    (l.href === '/' ? pathname === '/' : pathname.startsWith(l.href))
                      ? 'active'
                      : ''
                  }
                  href={destination(l.href, s)}
                >
                  {l.label}
                </a>
                {hasMenu && (
                  <>
                    <button
                      className="drop-trigger"
                      aria-label={'Show ' + l.label + ' menu'}
                      aria-expanded={isOpen}
                      onClick={() => setOpenMenu(isOpen ? null : l.href)}
                    >
                      <ChevronDown size={12} />
                    </button>
                    {isOpen && (
                      <div className="mega">
                        {l.href === '/collections'
                          ? cats
                              .filter((c) => !c.parent)
                              .map((c) => (
                                <a key={c.id} href={'/collections/' + c.slug}>
                                  {photo(c) && (
                                    <img
                                      src={photo(c)}
                                      alt=""
                                      loading="lazy"
                                      decoding="async"
                                    />
                                  )}
                                  {c.title}
                                </a>
                              ))
                          : isManufacturing
                            ? manufacturingLinks.map((i) => (
                                <a key={i.href} href={i.href}>
                                  {i.label}
                                </a>
                              ))
                            : l.children?.map((i) => (
                                <a key={i.href} href={destination(i.href, s)}>
                                  {i.label}
                                </a>
                              ))}
                      </div>
                    )}
                  </>
                )}
              </div>
              )
            })}
          </nav>
          <div className="header-tools">
            <button
              className="icon mobile-hamburger"
              aria-label="Open menu"
              onClick={() => openOverlay('menu')}
            >
              <Menu />
            </button>
          </div>
        </div>
      </header>
      <dialog
        ref={modal}
        aria-label={overlay === 'menu' ? 'Navigation menu' : 'Search furniture'}
        className={
          'shell-dialog' +
          (overlay === 'menu' ? ' menu-drawer' : overlay === 'search' ? ' search-bar-dialog' : '') +
          (closing ? ' is-closing' : '')
        }
        onAnimationEnd={(e) => {
          if (closing && e.target === modal.current) finishClose()
        }}
        onCancel={(e) => {
          e.preventDefault()
          requestClose()
        }}
        onClick={(e) => {
          if (e.target === modal.current) requestClose()
        }}
      >
        <div className="dialog-body">
          {overlay === 'menu' ? (
            <>
              <div className="drawer-head">
                <Brand s={s} />
                <button
                  className="icon drawer-close"
                  onClick={requestClose}
                  aria-label="Close"
                >
                  <X size={20} />
                </button>
              </div>
              <nav className="drawer-links">
                {links.map((n) => (
                  <div key={n.label}>
                    <a href={destination(n.href, s)}>
                      {n.label}
                      <ArrowUpRight size={16} />
                    </a>
                    {n.href === '/collections' && (
                      <div className="drawer-sublinks">
                        {cats
                          .filter((c) => !c.parent)
                          .map((c) => (
                            <a href={'/collections/' + c.slug} key={c.id}>
                              {c.title}
                            </a>
                          ))}
                      </div>
                    )}
                    {n.href === '/manufacturing' && (
                      <div className="drawer-sublinks">
                        <a href="/manufacturing">Sofa Manufacturing</a>
                        <a href="/manufacturing/wooden-furniture">
                          Wooden Furnitures Manufacturing
                        </a>
                      </div>
                    )}
                    {n.children?.map((c) => (
                      <a href={destination(c.href, s)} key={c.label}>
                        {c.label}
                      </a>
                    ))}
                  </div>
                ))}
                <a href={destination('@whatsapp', s)}>{s.whatsLabel}</a>
              </nav>
              <div className="drawer-foot">
                <a href="/privacy-policy">
                  Privacy Policy
                  <ArrowUpRight size={14} />
                </a>
              </div>
            </>
          ) : (
            <div className="wrap search-bar-row">
              <form action="/collections" className="search-form">
                <input
                  autoFocus
                  name="q"
                  placeholder="Search sofas, beds, tables…"
                  aria-label="Search catalogue"
                  required
                />
                <button className="search-submit" type="submit" aria-label="Search">
                  <Search size={18} />
                  <span className="search-submit-label">Search</span>
                </button>
              </form>
              <button
                className="icon drawer-close"
                onClick={requestClose}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>
          )}
        </div>
      </dialog>
    </>
  )
}
export function Footer({ s, cats }: { s: Settings; cats: Entry[] }) {
  return (
    <>
      <footer>
        <div className="wrap footer-grid">
        <div>
          <Brand s={s} footer />
          <p lang="ta">{s.tamilName}</p>
          <p>{s.intro}</p>
          <small lang="ta">
            {s.tamilBusinessType}
            <br />
            {s.motto}
          </small>
        </div>
        <div>
          <h3>Explore</h3>
          {s.footerNav
            ?.filter((l) => l.visible !== false)
            .map((l) => (
              <a href={destination(l.href, s)} key={l.label}>
                {l.label}
              </a>
            ))}
        </div>
        <div>
          <h3>Collections</h3>
          {cats
            .filter((c) => !c.parent)
            .map((c) => (
              <a key={c.id} href={'/collections/' + c.slug}>
                {c.title}
              </a>
            ))}
        </div>
      </div>
      <div className="wrap footer-base">
        <span>
          © {new Date().getFullYear()} {s.name}
        </span>
        <span>GSTIN {s.gstin}</span>
      </div>
      <div className="wrap footer-credit">
        <a
          className="underlink"
          href="https://www.grozetsoftwaresolutions.com"
          target="_blank"
          rel="noopener noreferrer"
        >
          Designed and developed by grozetsoftwaresolutions
        </a>
      </div>
      </footer>
      <a
        className="whats-float"
        href={destination('@whatsapp', s)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={s.whatsLabel || 'Chat on WhatsApp'}
      >
        <WhatsAppBadgeIcon />
      </a>
    </>
  )
}
