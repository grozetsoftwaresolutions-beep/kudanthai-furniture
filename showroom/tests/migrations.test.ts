import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { PGlite } from '@electric-sql/pglite'
test('PostgreSQL applies the checked-in migrations in sequence and enforces enquiry reference uniqueness', async () => {
  const db = new PGlite()
  try {
    for (const file of (await readdir('src/migrations'))
      .filter((f) => /^\d.*\.ts$/.test(f))
      .sort()) {
      const src = await readFile('src/migrations/' + file, 'utf8')
      const up = src.split('export async function down')[0]
      const statements = [...up.matchAll(/db\.execute\(sql`([\s\S]*?)`\)/g)]
      assert.ok(statements.length, 'Migration must contain executable SQL')
      for (const [, sql] of statements) await db.exec(sql)
    }
    const rows = await db.query<{ table_name: string }>(
      "select table_name from information_schema.tables where table_schema='public'",
    )
    const names = rows.rows.map((t) => t.table_name)
    for (const name of [
      'users',
      'enquiries',
      'media',
      'settings',
      'pages',
      'manufacturing',
      'submission_limits',
      'products',
      'categories',
    ])
      assert.ok(names.includes(name), name)
    const insert =
      "insert into enquiries (reference,name,phone) values ('KF-CHECK','Validation','1234567890')"
    await db.exec(insert)
    await assert.rejects(() => db.exec(insert), /unique/i)
  } finally {
    await db.close()
  }
})
