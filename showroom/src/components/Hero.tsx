'use client'
import { useState } from 'react'
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { motion, MotionConfig } from 'motion/react'
import { destination, photo, type Section, type Settings } from '@/lib/design'
export function Hero({ block: b, s }: { block: Section; s: Settings }) {
  const [index, setIndex] = useState(0)
  const slides = [{ ...b, title: b.caption, link: b.link }, ...(b.items || [])]
  const slide = slides[index] || slides[0]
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
                <a className="hero-secondary" href={destination(b.secondaryLink, s)}>
                  {b.secondaryButton}
                  <ArrowUpRight size={15} />
                </a>
              </div>
            </motion.div>
          </div>
        </div>
        <div className="hero-visual">
          {photo(slide, 'hero') && (
            <picture key={index}>
              {index === 0 && b.mobileImage?.url && (
                <source media="(max-width:700px)" srcSet={b.mobileImage.url} />
              )}
              <img
                className="hero-image"
                src={photo(slide, 'hero')}
                alt={slide.image?.alt || slide.title || 'Furniture interior'}
                fetchPriority="high"
              />
            </picture>
          )}
          <div className="photo-controls">
            <a href={destination(slide.link, s)}>
              {slide.title}
              {!slide.image && slide.sample && (
                <small className="illustration-tag">Illustration</small>
              )}
              <ArrowUpRight size={15} />
            </a>
            {slides.length > 1 && (
              <div className="slider-buttons">
                <button
                  aria-label="Previous interior"
                  onClick={() => setIndex((index - 1 + slides.length) % slides.length)}
                >
                  <ChevronLeft size={17} />
                </button>
                <span aria-live="polite">
                  {String(index + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
                </span>
                <button
                  aria-label="Next interior"
                  onClick={() => setIndex((index + 1) % slides.length)}
                >
                  <ChevronRight size={17} />
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </MotionConfig>
  )
}
