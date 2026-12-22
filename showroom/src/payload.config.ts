import path from 'node:path'
import { mkdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { randomBytes } from 'node:crypto'
import { buildConfig, type CollectionConfig } from 'payload'
import { revalidatePath } from 'next/cache'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import sharp from 'sharp'
import { Limits } from './cms/limits'
import { auditActor } from './cms/guards'
import {
  Users,
  Pages,
  Categories,
  Products,
  Processes,
  Gallery,
  Reviews,
  Redirects,
  Media,
  Attachments,
  Enquiries,
  Audit,
  Settings,
} from './cms/collections'
const local =
  !process.env.DATABASE_URL &&
  (process.env.NODE_ENV !== 'production' || process.env.LOCAL_PREVIEW === '1')
function secret() {
  if (process.env.AUTH_SECRET && process.env.AUTH_SECRET.length >= 32)
    return process.env.AUTH_SECRET
  if (!local) throw new Error('Configure AUTH_SECRET with at least 32 random characters.')
  mkdirSync('.runtime', { recursive: true })
  const file = '.runtime/auth.key'
  if (!existsSync(file)) {
    try {
      writeFileSync(file, randomBytes(48).toString('hex'), { flag: 'wx', mode: 0o600 })
    } catch (error) {
      if (!existsSync(file)) throw error
    }
  }
  return readFileSync(file, 'utf8').trim()
}
const db = local
  ? sqliteAdapter({
      client: {
        url:
          process.env.NODE_ENV === 'test' && /^[a-f0-9-]{36}$/.test(process.env.CMS_TEST_ID || '')
            ? 'file:.runtime/test-' + process.env.CMS_TEST_ID + '.db'
            : 'file:.runtime/showroom.db',
      },
      busyTimeout: 10000,
      wal: true,
      push: process.env.PAYLOAD_SCHEMA_SYNC === '1' || process.env.NODE_ENV === 'test',
    })
  : postgresAdapter({
      pool: { connectionString: process.env.DATABASE_URL, max: 4 },
      migrationDir: path.resolve('src/migrations'),
      push: false,
    })
function revalidatePublic() {
  try {
    revalidatePath('/', 'layout')
  } catch {
    // Ignored outside Next.js server request context (e.g. CLI scripts/tests).
  }
}
function audited(c: CollectionConfig): CollectionConfig {
  return {
    ...c,
    hooks: {
      ...c.hooks,
      afterChange: [
        ...(c.hooks?.afterChange ?? []),
        async ({ doc, operation, req }) => {
          await req.payload.create({
            collection: 'audit-logs',
            req,
            data: {
              actor: auditActor(req),
              action: operation,
              resource: c.slug,
              record: String(doc.id),
            },
          })
          revalidatePublic()
          return doc
        },
      ],
      afterDelete: [
        ...(c.hooks?.afterDelete ?? []),
        async ({ doc, req }) => {
          await req.payload.create({
            collection: 'audit-logs',
            req,
            data: {
              actor: req.user?.email || 'System',
              action: 'delete',
              resource: c.slug,
              record: String(doc.id),
            },
          })
          revalidatePublic()
        },
      ],
    },
  }
}
const buckets = process.env.S3_BUCKET
const blobToken = process.env.BLOB_READ_WRITE_TOKEN
if (!local && !buckets && !blobToken && process.env.NODE_ENV === 'production')
  throw new Error('Configure Vercel Blob (BLOB_READ_WRITE_TOKEN) or S3-compatible media storage (S3_BUCKET) for production.')
export default buildConfig({
  secret: secret(),
  db,
  sharp,
  editor: lexicalEditor(),
  typescript: { autoGenerate: false },
  graphQL: { disable: true },
  admin: {
    user: 'users',
    avatar: 'default',
    theme: 'light',
    importMap: {
      baseDir: path.resolve('src'),
      importMapFile: path.resolve('src/app/(cms)/admin/importMap.js'),
    },
    meta: { titleSuffix: ' · Kudanthai Furniture' },
    components: {
      header: ['/components/AdminBrand#AdminMasthead'],
      beforeNavLinks: ['/components/AdminBrand#AdminNavBrand'],
      beforeDashboard: ['/components/Dashboard#Dashboard'],
      graphics: {
        Logo: '/components/AdminBrand#AdminBrand',
        Icon: '/components/AdminBrand#AdminIcon',
      },
    },
  },
  collections: [
    ...[
      Users,
      Pages,
      Categories,
      Products,
      Gallery,
      Processes,
      Reviews,
      Redirects,
      Media,
      Attachments,
      Enquiries,
    ].map(audited),
    Audit,
    Limits,
  ],
  globals: [
    {
      ...Settings,
      hooks: {
        afterChange: [
          async ({ doc, req }) => {
            await req.payload.create({
              collection: 'audit-logs',
              req,
              data: {
                actor: req.user?.email || 'System',
                action: 'update',
                resource: 'settings',
                record: 'business',
              },
            })
            revalidatePublic()
            return doc
          },
        ],
      },
    },
  ],
  csrf: Array.from(
    new Set([
      'https://www.kudanthaifurniture.com',
      'https://kudanthaifurniture.com',
      ...(process.env.NEXT_PUBLIC_SITE_URL ? [process.env.NEXT_PUBLIC_SITE_URL] : []),
      ...(process.env.NODE_ENV !== 'production'
        ? ['http://localhost:3000', 'http://127.0.0.1:3000']
        : []),
    ]),
  ),
  upload: { limits: { fileSize: 500 * 1024 }, abortOnLimit: true },
  plugins: blobToken
    ? [
        vercelBlobStorage({
          enabled: true,
          collections: { media: true, attachments: true },
          token: blobToken,
        }),
      ]
    : buckets
      ? [
          s3Storage({
            bucket: buckets,
            collections: { media: { prefix: 'media' }, attachments: { prefix: 'private' } },
            config: {
              region: process.env.S3_REGION || 'auto',
              endpoint: process.env.S3_ENDPOINT || undefined,
              forcePathStyle: !!process.env.S3_ENDPOINT,
              credentials: process.env.S3_ACCESS_KEY_ID
                ? {
                    accessKeyId: process.env.S3_ACCESS_KEY_ID,
                    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
                  }
                : undefined,
            },
          }),
        ]
      : [],
})
