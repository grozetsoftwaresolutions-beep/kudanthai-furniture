'use client'
import { useEffect, useState } from 'react'
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { motion, MotionConfig, useReducedMotion } from 'motion/react'
import { destination, photo, type Section, type Settings } from '@/lib/design'
export function Hero({ block: b, s }: { block: Section; s: Settings }) {
  const reducedMotion = useReducedMotion()
  const [resetKey, setResetKey] = useState(0)
  const [slide, setSlide] = useState({ index: 0, previous: -1, direction: 1 })
  const slides = [{ ...b, title: b.caption, link: b.link }, ...(b.items || [])]
  const current = slides[slide.index] || slides[0]
  const rotating = s.animations !== false && !reducedMotion && slides.length > 1

  useEffect(() => {
    if (!rotating) return
    const timer = window.setInterval(() => {
      if (document.hidden) return
      setSlide(({ index }) => ({
        index: (index + 1) % slides.length,
        previous: index,
        direction: 1,
      }))
    }, 3500)
    return () => window.clearInterval(timer)
  }, [rotating, slides.length, resetKey])

  function move(step: number) {
    setResetKey((k) => k + 1)
    setSlide(({ index }) => ({
      index: (index + step + slides.length) % slides.length,
      previous: index,
      direction: step,
    }))
  }
  return (
    <MotionConfig reducedMotion={s.animations ? 'user' : 'always'}>
      <section className={'hero ' + (b.variant || 'standard')}>
        <div className="hero-words">
          <div className="hero-copy">
            <motion.div initial={false} animate={{ opacity: 1, y: 0 }}>
              <div className="kicker light">
                <i />
                {b.eyebrow}
              </div>
              <h1>
                {b.title}
                <em>{b.accent}</em>
              </h1>
              <p>{b.description}</p>
              <div className="hero-actions">
                <a className="btn gold" href={destination(b.link, s)}>
                  {b.button}
                  <ArrowRight size={17} />
                </a>
                <a className="btn gold" href={destination(b.secondaryLink, s)}>
                  {b.secondaryButton}
                  <ArrowUpRight size={15} />
                </a>
              </div>
            </motion.div>
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-slides" data-direction={slide.direction === 1 ? 'right' : 'left'}>
            {slides.map((item, i) => {
              const src = photo(item, 'hero')
              if (!src) return null
              const active = i === slide.index
              const state = active
                ? slide.previous < 0
                  ? 'still'
                  : 'entering'
                : i === slide.previous
                  ? 'leaving'
                  : 'hidden'
              return (
                <picture key={i} className="hero-slide" data-state={state} aria-hidden={!active}>
                  {i === 0 && b.mobileImage?.url && (
                    <source media="(max-width:700px)" srcSet={b.mobileImage.url} />
                  )}
                  <img
                    className="hero-image"
                    src={src}
                    alt={item.image?.alt || item.title || 'Furniture interior'}
                    loading={i === 0 ? 'eager' : 'lazy'}
                    fetchPriority={i === 0 ? 'high' : 'low'}
                    decoding="async"
                  />
                </picture>
              )
            })}
          </div>
          {slides.length > 1 && (
            <div className="hero-nav" aria-label="Banner slide controls">
              <button type="button" aria-label="Previous slide" onClick={() => move(-1)}>
                <ChevronLeft size={18} />
              </button>
              <button type="button" aria-label="Next slide" onClick={() => move(1)}>
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </div>
      </section>
    </MotionConfig>
  )
}
