import { test } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { unlink } from 'node:fs/promises'
import { destination, type Settings } from '../src/lib/design'
test('CMS publications, drafts, revisions, ownership and relationships persist across reads', async () => {
  Object.assign(process.env, { NODE_ENV: 'test' })
  if (process.env.DATABASE_URL) throw Error('Use the isolated local test database for this suite.')
  process.env.CMS_TEST_ID = randomUUID()
  const { getPayload } = await import('payload'),
    { default: config } = await import('../src/payload.config')
  const p = await getPayload({ config }),
    visible = async (collection: string) =>
      p.find({
        collection,
        draft: false,
        overrideAccess: false,
        depth: 1,
        pagination: false,
        where: { _status: { equals: 'published' } },
      })
  try {
    const admin = await p.create({
      collection: 'users',
      data: {
        email: 'owner@integration.test',
        password: randomUUID(),
        role: 'owner',
      },
    })
    await assert.rejects(
      () => p.update({ collection: 'users', id: admin.id, data: { role: 'editor' } }),
      /at least one owner/,
    )
    await assert.rejects(
      () => p.delete({ collection: 'users', id: admin.id }),
      /at least one owner/,
    )
    const initial = {
      name: 'Test showroom',
      phone: '+919000000000',
      whatsapp: '+919000000000',
      address: 'Original address',
      maps: 'https://maps.app.goo.gl/original',
      nav: [{ label: 'Manufacturing', href: '/manufacturing', visible: true }],
      _status: 'published',
    }
    await p.updateGlobal({ slug: 'settings', data: initial })
    await p.updateGlobal({
      slug: 'settings',
      data: {
        whatsapp: '+919000000001',
        address: 'Updated address',
        maps: 'https://maps.app.goo.gl/updated',
        _status: 'published',
      },
    })
    const s = (await p.findGlobal({ slug: 'settings', draft: false })) as unknown as Settings
    assert.equal(
      destination('@whatsapp', s),
      'https://wa.me/919000000001?text=Hello%20Test%20showroom%2C%20I%20would%20like%20to%20enquire%20about%20your%20furniture.',
    )
    assert.equal(destination('@maps', s), 'https://maps.app.goo.gl/updated')
    assert.equal(s.address, 'Updated address')
    const gallery = await p.create({
      collection: 'media',
      filePath: 'public/images/bedroom.webp',
      data: { alt: 'Verification photo', mediaGroup: 'Product' },
    })
    await p.updateGlobal({ slug: 'settings', data: { logo: gallery.id, _status: 'published' } })
    assert.equal(
      (await p.findGlobal({ slug: 'settings', depth: 1 })).logo.alt,
      'Verification photo',
    )
    const category = await p.create({
      collection: 'categories',
      data: { title: 'Test beds', slug: 'test-beds', _status: 'published' },
    })
    const item = await p.create({
      collection: 'products',
      data: {
        title: 'New bed',
        slug: 'test-bed',
        description: 'Solid wood test bed.',
        categories: [category.id],
        _status: 'draft',
      },
      draft: true,
    })
    assert.equal((await visible('products')).totalDocs, 0)
    await p.update({ collection: 'products', id: item.id, data: { _status: 'published' } })
    let products = await visible('products')
    assert.equal(products.docs[0].categories[0].slug, 'test-beds')
    await p.update({
      collection: 'products',
      id: item.id,
      data: { title: 'Later draft', _status: 'draft' },
      draft: true,
    })
    assert.equal((await visible('products')).docs[0].title, 'New bed')
    await p.update({
      collection: 'products',
      id: item.id,
      data: { image: gallery.id, _status: 'published' },
    })
    products = await visible('products')
    assert.equal(products.docs[0].image.alt, 'Verification photo')
    await assert.rejects(
      () => p.delete({ collection: 'categories', id: category.id }),
      /Move the products/,
    )
    await assert.rejects(() => p.delete({ collection: 'media', id: gallery.id }), /used/)
    for (let n = 1; n <= 6; n++)
      await p.create({
        collection: 'manufacturing',
        data: { title: 'Workshop stage ' + n, image: gallery.id, order: n, _status: 'published' },
      })
    assert.equal((await visible('manufacturing')).docs.length, 6)
    const page = await p.create({
      collection: 'pages',
      data: {
        title: 'About our showroom',
        slug: 'about',
        sections: [
          { type: 'cta', title: 'First', enabled: true },
          { type: 'features', title: 'Second', enabled: true },
        ],
        _status: 'published',
      },
    })
    await p.update({
      collection: 'pages',
      id: page.id,
      data: {
        title: 'Our new introduction',
        sections: [
          { type: 'features', title: 'Second', enabled: true },
          { type: 'cta', title: 'First', enabled: false },
        ],
        _status: 'published',
      },
    })
    const pub = (await visible('pages')).docs[0]
    assert.equal(pub.title, 'Our new introduction')
    assert.deepEqual(
      pub.sections
        .filter((b: { enabled: boolean }) => b.enabled)
        .map((b: { title: string }) => b.title),
      ['Second'],
    )
    const revisions = await p.findVersions({
      collection: 'pages',
      where: { parent: { equals: page.id } },
    })
    assert.ok(revisions.totalDocs >= 2)
    assert.equal(p.config.upload.limits?.fileSize, 500 * 1024)
    const mediaCol = p.collections['media']?.config
    assert.ok(mediaCol?.hooks?.beforeValidate?.length)
    await assert.rejects(
      async () => {
        for (const hook of mediaCol.hooks.beforeValidate) {
          await hook({
            data: { filesize: 500 * 1024 + 1 },
            operation: 'create',
            req: {} as never,
            collection: mediaCol,
            context: {},
          })
        }
      },
      /500 KB/,
    )
    const removablePhoto = await p.create({
      collection: 'media',
      filePath: 'public/images/bedroom.webp',
      data: { alt: 'Removable product photo', mediaGroup: 'Product' },
    })
    const productWithPhoto = await p.create({
      collection: 'products',
      data: {
        title: 'Photo cleanup chair',
        slug: 'photo-cleanup-chair',
        description: 'Testing automatic media DB cleanup.',
        categories: [category.id],
        image: removablePhoto.id,
        _status: 'published',
      },
    })
    await p.update({
      collection: 'products',
      id: productWithPhoto.id,
      data: { image: null, _status: 'published' },
    })
    const remainingMedia = await p.find({
      collection: 'media',
      where: { id: { equals: removablePhoto.id } },
      depth: 0,
    })
    assert.equal(remainingMedia.totalDocs, 0)
    await assert.rejects(() =>
      p.create({ collection: 'products', overrideAccess: false, data: { title: 'Unauthorized' } }),
    )
    assert.ok((await p.count({ collection: 'audit-logs' })).totalDocs > 0)
  } finally {
    await p.destroy()
    for (const ext of ['', '-wal', '-shm'])
      await unlink('.runtime/test-' + process.env.CMS_TEST_ID + '.db' + ext).catch(() => {})
  }
})
