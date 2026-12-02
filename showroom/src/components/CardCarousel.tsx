'use client'

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useInView, useReducedMotion } from 'motion/react'

const mobileQuery = '(max-width: 700px)'
function subscribeToMobileViewport(onChange: () => void) {
  const query = window.matchMedia(mobileQuery)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}
const isMobileViewport = () => window.matchMedia(mobileQuery).matches
const desktopSnapshot = () => false

export function CardCarousel({
  slides,
  label,
  autoplay,
  direction = 'right',
  desktopGrid = 'piece-grid',
}: {
  slides: { id: string | number; card: ReactNode }[]
  label: string
  autoplay: boolean
  direction?: 'left' | 'right'
  desktopGrid?: 'piece-grid' | 'room-grid'
}) {
  const mobile = useSyncExternalStore(subscribeToMobileViewport, isMobileViewport, desktopSnapshot)
  const region = useRef<HTMLDivElement>(null)
  const visible = useInView(region, { amount: 0.35 })
  const reducedMotion = useReducedMotion()
  const [manuallyNavigated, setManuallyNavigated] = useState(false)
  const [focused, setFocused] = useState(false)
  const forward = direction === 'right' ? 1 : -1
  const [slide, setSlide] = useState({ index: 0, previous: -1, direction: forward })
  const count = slides.length
  const rotating =
    mobile && autoplay && !reducedMotion && count > 1 && !manuallyNavigated && !focused && visible

  useEffect(() => {
    // A browser's back/forward cache can restore the previous React state.
    const resumeOnReturn = (event: PageTransitionEvent) => {
      if (event.persisted) {
        setManuallyNavigated(false)
        setFocused(false)
      }
    }
    window.addEventListener('pageshow', resumeOnReturn)
    return () => window.removeEventListener('pageshow', resumeOnReturn)
  }, [])

  useEffect(() => {
    if (!rotating) return
    const timer = window.setInterval(() => {
      if (document.hidden) return
      setSlide(({ index }) => ({ index: (index + 1) % count, previous: index, direction: forward }))
    }, 2000)
    return () => window.clearInterval(timer)
  }, [count, forward, rotating])

  function move(step: number) {
    setManuallyNavigated(true)
    setSlide(({ index }) => ({
      index: (index + step + count) % count,
      previous: index,
      direction: step * forward,
    }))
  }

  return (
    <div
      className="featured-carousel"
      role="group"
      aria-roledescription={mobile ? 'carousel' : undefined}
      aria-label={label}
      ref={region}
      onFocusCapture={(event) => {
        if (event.target.matches(':focus-visible')) setFocused(true)
      }}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false)
      }}
    >
      {count > 1 && (
        <div className="featured-controls">
          <button
            type="button"
            aria-label={'Previous ' + label.toLowerCase()}
            onClick={() => move(-1)}
          >
            <ChevronLeft size={19} />
          </button>
          <span aria-live={rotating ? 'off' : 'polite'}>
            {slide.index + 1} / {count}
          </span>
          <button type="button" aria-label={'Next ' + label.toLowerCase()} onClick={() => move(1)}>
            <ChevronRight size={19} />
          </button>
        </div>
      )}
      <div
        className={'featured-track ' + desktopGrid}
        data-direction={slide.direction === 1 ? 'right' : 'left'}
      >
        {slides.map(({ id, card }, index) => {
          const active = index === slide.index
          const state = active
            ? slide.previous < 0
              ? 'still'
              : 'entering'
            : index === slide.previous
              ? 'leaving'
              : 'hidden'
          return (
            <div
              key={id}
              className="featured-slide"
              data-state={state}
              aria-hidden={mobile ? !active : undefined}
              inert={mobile && !active}
            >
              {card}
            </div>
          )
        })}
      </div>
    </div>
  )
}
