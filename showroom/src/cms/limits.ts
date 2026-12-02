import type { CollectionConfig, Payload } from 'payload'
import { sql } from '@payloadcms/db-postgres'
import { createHmac } from 'node:crypto'
export const Limits: CollectionConfig = {
  slug: 'submission-limits',
  admin: { hidden: true },
  timestamps: false,
  access: { create: () => false, read: () => false, update: () => false, delete: () => false },
  fields: [
    { type: 'text', name: 'fingerprint', unique: true, required: true },
    { type: 'number', name: 'period', required: true },
    { type: 'number', name: 'used', required: true },
  ],
}
export async function admit(p: Payload, key: string, max: number) {
  const fingerprint = createHmac('sha256', p.secret).update(key).digest('hex'),
    period = Math.floor(Date.now() / 900000)
  const query = sql`INSERT INTO submission_limits (fingerprint,period,used) VALUES (${fingerprint},${period},1) ON CONFLICT (fingerprint) DO UPDATE SET period=excluded.period, used=CASE WHEN submission_limits.period=excluded.period THEN submission_limits.used+1 ELSE 1 END WHERE submission_limits.period<>excluded.period OR submission_limits.used<${max} RETURNING used`
  if (p.db.name === 'sqlite') {
    const result = await (
      p.db as unknown as { drizzle: { all: (q: typeof query) => Promise<unknown[]> } }
    ).drizzle.all(query)
    return result.length > 0
  }
  const result = await (
    p.db as unknown as { drizzle: { execute: (q: typeof query) => Promise<{ rows: unknown[] }> } }
  ).drizzle.execute(query)
  return result.rows.length > 0
}
