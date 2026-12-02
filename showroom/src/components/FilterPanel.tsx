'use client'
import { useRef } from 'react'
import { SlidersHorizontal, X } from 'lucide-react'
export function FilterPanel({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  return (
    <div className="filter-mobile">
      <button className="btn outline" onClick={() => ref.current?.showModal()}>
        <SlidersHorizontal size={16} />
        Filter & sort
      </button>
      <dialog ref={ref} className="filter-sheet">
        <div className="row-between">
          <h2>Filter & sort</h2>
          <button className="icon" aria-label="Close filters" onClick={() => ref.current?.close()}>
            <X />
          </button>
        </div>
        {children}
      </dialog>
    </div>
  )
}
