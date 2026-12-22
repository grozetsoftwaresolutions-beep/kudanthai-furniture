'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

const HEADING_SELECTOR = 'main h1, main h2, main h3'
const IMAGE_SELECTOR = 'main img'

function shouldSkipImage(img: HTMLImageElement): boolean {
  if (img.closest('.hero, .continuous-slider, .featured-carousel, .lightbox, dialog')) {
    return true
  }
  return false
}

export function ScrollReveal() {
  const pathname = usePathname()

  useEffect(() => {
    const prefersReduced =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      document.documentElement.dataset.motion === 'off'
    if (prefersReduced) return

    const observed = new WeakSet<Element>()

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target as HTMLElement
          if (entry.isIntersecting) {
            el.dataset.srState = 'in'
          } else if (entry.boundingClientRect.top > window.innerHeight * 0.85) {
            // Reset only when scrolled back below viewport for zoom-in-out feel
            el.dataset.srState = 'out'
          }
        }
      },
      {
        threshold: 0.01,
        rootMargin: '120px 0px 80px 0px',
      },
    )

    function register() {
      const headings = document.querySelectorAll<HTMLElement>(HEADING_SELECTOR)
      for (const el of headings) {
        if (observed.has(el) || el.closest('.hero')) continue
        observed.add(el)
        el.classList.add('sr-heading')
        const rect = el.getBoundingClientRect()
        if (rect.top < window.innerHeight * 0.95 && rect.bottom > 0) {
          el.dataset.srState = 'in'
        } else {
          el.dataset.srState = 'out'
        }
        observer.observe(el)
      }

      const images = document.querySelectorAll<HTMLImageElement>(IMAGE_SELECTOR)
      for (const img of images) {
        if (observed.has(img) || shouldSkipImage(img)) continue
        observed.add(img)
        img.classList.add('sr-image')
        const rect = img.getBoundingClientRect()
        if (rect.top < window.innerHeight * 0.95 && rect.bottom > 0) {
          img.dataset.srState = 'in'
        } else {
          img.dataset.srState = 'out'
        }
        observer.observe(img)
      }
    }

    register()

    const main = document.querySelector('main')
    const mutation = main
      ? new MutationObserver(() => {
          register()
        })
      : null
    if (main && mutation) {
      mutation.observe(main, { childList: true, subtree: true })
    }

    return () => {
      observer.disconnect()
      mutation?.disconnect()
    }
  }, [pathname])

  return null
}
