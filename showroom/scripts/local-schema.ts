import { existsSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'

export function prepareLocalSchema() {
  if (process.env.DATABASE_URL || !existsSync('.runtime/showroom.db')) return false
  const db = new DatabaseSync('.runtime/showroom.db')
  try {
    if (!db.prepare("SELECT name FROM sqlite_schema WHERE name='settings' AND type='table'").get())
      return false
    db.exec('PRAGMA busy_timeout=10000; BEGIN IMMEDIATE;')
    for (const table of ['settings', 'pages', 'products', 'categories']) {
      for (const [name, prefix] of [
        [table, ''],
        ['_' + table + '_v', 'version_'],
      ]) {
        const columns = db.prepare('SELECT name FROM pragma_table_info(?)').all(name)
        if (!columns.length) continue
        if (!columns.some((column) => column.name === prefix + 'canonical_path'))
          db.exec('ALTER TABLE "' + name + '" ADD COLUMN "' + prefix + 'canonical_path" TEXT')
        if (!columns.some((column) => column.name === prefix + 'no_index'))
          db.exec(
            'ALTER TABLE "' + name + '" ADD COLUMN "' + prefix + 'no_index" INTEGER DEFAULT 0',
          )
      }
    }
    const lockColumns = db
      .prepare("SELECT name FROM pragma_table_info('payload_locked_documents_rels')")
      .all()
    db.exec(`
      CREATE TABLE IF NOT EXISTS products_variants (
        _order INTEGER NOT NULL, _parent_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
        id TEXT PRIMARY KEY NOT NULL, name TEXT, description TEXT, image_id INTEGER REFERENCES media(id) ON DELETE SET NULL
      );
      CREATE TABLE IF NOT EXISTS _products_v_version_variants (
        _order INTEGER NOT NULL, _parent_id INTEGER NOT NULL REFERENCES _products_v(id) ON DELETE CASCADE,
        id INTEGER PRIMARY KEY NOT NULL, name TEXT, description TEXT, image_id INTEGER REFERENCES media(id) ON DELETE SET NULL, _uuid TEXT
      );
      CREATE TABLE IF NOT EXISTS redirects (
        id INTEGER PRIMARY KEY NOT NULL, from_path TEXT NOT NULL, to_path TEXT NOT NULL,
        enabled INTEGER DEFAULT 1, permanent INTEGER DEFAULT 1,
        updated_at TEXT NOT NULL, created_at TEXT NOT NULL
      );
      CREATE UNIQUE INDEX IF NOT EXISTS redirects_from_path_idx ON redirects(from_path);
      CREATE INDEX IF NOT EXISTS redirects_updated_at_idx ON redirects(updated_at);
      CREATE INDEX IF NOT EXISTS redirects_created_at_idx ON redirects(created_at);
      CREATE INDEX IF NOT EXISTS products_variants_order_idx ON products_variants(_order);
      CREATE INDEX IF NOT EXISTS products_variants_parent_id_idx ON products_variants(_parent_id);
      CREATE INDEX IF NOT EXISTS products_variants_image_idx ON products_variants(image_id);
      CREATE INDEX IF NOT EXISTS _products_v_version_variants_order_idx ON _products_v_version_variants(_order);
      CREATE INDEX IF NOT EXISTS _products_v_version_variants_parent_id_idx ON _products_v_version_variants(_parent_id);
      CREATE INDEX IF NOT EXISTS _products_v_version_variants_image_idx ON _products_v_version_variants(image_id);
    `)
    if (!lockColumns.some((column) => column.name === 'redirects_id'))
      db.exec(
        'ALTER TABLE payload_locked_documents_rels ADD COLUMN redirects_id INTEGER REFERENCES redirects(id) ON DELETE CASCADE',
      )
    db.exec(
      'CREATE INDEX IF NOT EXISTS payload_locked_documents_rels_redirects_id_idx ON payload_locked_documents_rels(redirects_id)',
    )
    const scratch = db
      .prepare("SELECT name FROM sqlite_schema WHERE type='table' AND name='__new_settings'")
      .get()
    if (scratch) {
      if (db.prepare('SELECT COUNT(*) AS total FROM __new_settings').get()?.total !== 0)
        throw new Error(
          'An interrupted settings migration contains data. Preserve both tables before retrying.',
        )
      db.exec('DROP TABLE __new_settings')
    }
    db.exec('COMMIT')
    return true
  } finally {
    db.close()
  }
}
