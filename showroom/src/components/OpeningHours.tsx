import type { Settings } from '@/lib/design'
export function OpeningHours({ s }: { s: Settings }) {
  return s.dailyHours?.length ? (
    <details>
      <summary>Daily opening hours</summary>
      <dl>
        {s.dailyHours.map((d, i) => (
          <div key={i}>
            <dt>{d.day}</dt>
            <dd>
              {d.closed ? 'Closed' : [d.opens, d.closes].filter(Boolean).join(' – ')} {d.note}
            </dd>
          </div>
        ))}
      </dl>
    </details>
  ) : null
}
