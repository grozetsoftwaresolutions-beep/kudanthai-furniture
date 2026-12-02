'use client'
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <section className="wrap section empty">
      <h1>Unable to load this page</h1>
      <button className="btn dark" onClick={reset}>
        Try again
      </button>
    </section>
  )
}
