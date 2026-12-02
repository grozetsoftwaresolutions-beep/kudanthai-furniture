'use client'
import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Expand, X } from 'lucide-react'
import { useReducedMotion } from 'motion/react'
import { photo, type Asset } from '@/lib/design'
type Tile = Asset & { tags?: string }
export function Pictures({
  items,
  product = false,
  filter = false,
}: {
  items: Tile[]
  product?: boolean
  filter?: boolean
}) {
  const [tag, setTag] = useState('All'),
    [idx, setIdx] = useState(0),
    [open, setOpen] = useState(false)
  const reducedMotion = useReducedMotion()
  const dialog = useRef<HTMLDialogElement>(null),
    start = useRef(0)
  const list = items.filter((i) => photo(i) && (tag === 'All' || i.tags === tag)),
    active = list[idx] || list[0]
  useEffect(() => {
    if (!product || list.length <= 1 || open || reducedMotion) return
    const timer = window.setInterval(() => {
      if (document.hidden) return
      setIdx((i) => (i + 1) % list.length)
    }, 1000)
    return () => window.clearInterval(timer)
  }, [list.length, open, product, reducedMotion])
  const move = (n: number) => setIdx((i) => (i + n + list.length) % list.length)
  const close = () => {
    dialog.current?.close()
    setOpen(false)
  }
  const show = (i: number) => {
    setIdx(i)
    setOpen(true)
    dialog.current?.showModal()
  }
  if (!list.length) return <p className="empty">Photographs will appear here when published.</p>
  return (
    <>
      {filter && (
        <div className="chips">
          {['All', ...new Set(items.map((i) => i.tags).filter(Boolean))].map((t) => (
            <button
              className={t === tag ? 'selected' : ''}
              key={t}
              onClick={() => {
                setTag(t!)
                setIdx(0)
              }}
            >
              {t}
            </button>
          ))}
        </div>
      )}
      {product && active ? (
        <div className="product-gallery">
          <button className="main-picture" onClick={() => show(idx)}>
            <img
              src={photo(active, 'hero')}
              alt={active.image?.alt || active.title || 'Furniture photograph'}
            />
            <Expand />
          </button>
          {list.length > 1 && (
            <div className="thumbs">
              {list.map((a, i) => (
                <button key={i} onClick={() => setIdx(i)} aria-label={'Show photograph ' + (i + 1)}>
                  <img src={photo(a)} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="gallery-grid">
          {list.map((a, i) => (
            <button key={i} onClick={() => show(i)}>
              <img
                loading="lazy"
                src={photo(a)}
                alt={a.image?.alt || a.title || 'Gallery photograph'}
              />
              <span>
                {a.title || a.caption}
                <Expand size={15} />
              </span>
            </button>
          ))}
        </div>
      )}
      <dialog
        ref={dialog}
        className="lightbox"
        onCancel={() => setOpen(false)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') move(1)
          if (e.key === 'ArrowLeft') move(-1)
        }}
        onTouchStart={(e) => {
          start.current = e.touches[0].clientX
        }}
        onTouchEnd={(e) => {
          const d = e.changedTouches[0].clientX - start.current
          if (Math.abs(d) > 55) move(d < 0 ? 1 : -1)
        }}
      >
        {open && active && (
          <>
            <button className="light-close" aria-label="Close photograph" onClick={close}>
              <X />
            </button>
            <img
              src={photo(active, 'hero')}
              alt={active.image?.alt || active.title || 'Furniture photograph'}
            />
            <div className="light-controls">
              <button aria-label="Previous photograph" onClick={() => move(-1)}>
                <ArrowLeft />
              </button>
              <span>
                {active.caption || active.title} · {idx + 1}/{list.length}
              </span>
              <button aria-label="Next photograph" onClick={() => move(1)}>
                <ArrowRight />
              </button>
            </div>
          </>
        )}
      </dialog>
    </>
  )
}
