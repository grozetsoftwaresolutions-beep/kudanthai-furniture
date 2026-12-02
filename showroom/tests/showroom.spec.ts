import { test, expect, type APIRequestContext } from '@playwright/test'
import { readFile } from 'node:fs/promises'
async function localCredentials() {
  const base = process.env.TEST_BASE_URL || 'http://localhost:3000'
  if (!['localhost', '127.0.0.1'].includes(new URL(base).hostname))
    throw Error('These fixtures are for a local verification instance.')
  const credentials = await readFile('.runtime/owner-access.txt', 'utf8')
  return {
    email: credentials.match(/Email: (.+)/)![1],
    password: credentials.match(/Password: (.+)/)![1],
  }
}
async function signIn(request: APIRequestContext) {
  const login = await request.post('/api/users/login', {
    data: await localCredentials(),
  })
  expect(login.ok()).toBeTruthy()
}
test('all customer routes and administrative login load', async ({ request }) => {
  for (const route of [
    '/',
    '/collections',
    '/collections/bedroom',
    '/products/wooden-cot',
    '/manufacturing',
    '/custom-furniture',
    '/bulk-orders',
    '/about',
    '/contact',
    '/enquiry',
    '/privacy-policy',
    '/terms-and-conditions',
    '/admin/login',
    '/robots.txt',
    '/sitemap.xml',
  ]) {
    const res = await request.get(route)
    expect(res.status(), route).toBe(200)
  }
  expect((await request.get('/missing-showroom-page')).status()).toBe(404)
  expect((await request.get('/gallery')).status()).toBe(404)
  expect((await request.get('/preview?path=/about')).status()).toBe(403)
  expect((await request.post('/api/products', { data: { title: 'Unauthorized' } })).status()).toBe(
    403,
  )
  expect((await request.get('/api/enquiries')).status()).toBe(403)
})
test('home and catalogue fit every requested viewport', async ({ page }) => {
  for (const width of [320, 360, 375, 390, 414, 430, 768, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 })
    for (const route of ['/', '/collections']) {
      await page.goto(route)
      await page.locator('h1').waitFor()
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        width + 'px ' + route,
      ).toBeLessThanOrEqual(width + 1)
      expect(
        await page.locator('img').evaluateAll((imgs) =>
          imgs
            .filter((i): i is HTMLImageElement => i instanceof HTMLImageElement)
            .filter((i) => i.getAttribute('loading') !== 'lazy' && i.complete && !i.naturalWidth)
            .map((i) => i.src),
        ),
      ).toEqual([])
    }
  }
})
test('desktop search, room cards and product lightbox work', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 960 })
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Rooted in craft')
  await page.getByRole('button', { name: 'Next interior' }).click()
  await expect(page.locator('.photo-controls')).toContainText('The bedroom collection')
  await page.getByRole('button', { name: 'Search furniture' }).click()
  await page.getByRole('textbox', { name: 'Search catalogue' }).fill('cot')
  await page.getByRole('button', { name: 'Search', exact: true }).click()
  await expect(page.locator('.piece')).toHaveCount(1)
  await page.locator('.piece a').click()
  await expect(page.locator('h1')).toHaveText('Wooden Cot')
  await page.waitForLoadState('networkidle')
  await page.locator('.product-gallery .main-picture').click()
  await expect(page.locator('.lightbox')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('.lightbox')).not.toBeVisible()
})
test('both desktop furniture sections show four cards in one row', async ({ page }) => {
  await page.goto('/')
  for (const width of [701, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 })
    for (const name of ['Featured furniture', 'Furniture collections']) {
      const section = page.getByRole('group', { name, exact: true })
      const cards = section.getByRole('link')
      await expect(cards).toHaveCount(4)
      await expect(section.getByRole('button')).toHaveCount(0)
      const positions = await cards.evaluateAll((links) =>
        links.map((link) => {
          const { x, y } = link.getBoundingClientRect()
          return { x, y }
        }),
      )
      expect(new Set(positions.map(({ y }) => Math.round(y))).size).toBe(1)
      expect(new Set(positions.map(({ x }) => Math.round(x))).size).toBe(4)
    }
  }
})
test('featured furniture resumes autoplay after returning to the page', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const carousel = page.getByRole('group', { name: 'Featured furniture' })
  const currentCard = carousel.locator('.featured-slide[aria-hidden="false"]')
  await carousel.scrollIntoViewIfNeeded()
  await expect(currentCard).toHaveCount(1)
  await expect(currentCard).toContainText('Wooden Frame Sofa')
  await expect(currentCard).toContainText('Upholstered Sofa', { timeout: 9000 })
  await expect(carousel.locator('.featured-track')).toHaveAttribute('data-direction', 'right')
  await carousel.getByRole('button', { name: 'Next featured furniture' }).click()
  await expect(currentCard).toContainText('Wooden Cot')
  await expect(carousel.getByRole('button')).toHaveCount(2)
  await page.mouse.move(0, 0)
  await page.waitForTimeout(4300)
  await expect(currentCard).toContainText('Wooden Cot')
  await currentCard.getByRole('link').click()
  await expect(page).toHaveURL(/\/products\/wooden-cot$/)
  await page.goBack()
  await carousel.scrollIntoViewIfNeeded()
  const beforeAutoplay = await currentCard.getByRole('heading').textContent()
  await expect(currentCard.getByRole('heading')).not.toHaveText(beforeAutoplay!, { timeout: 9000 })

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.reload()
  await expect(carousel.getByRole('button')).toHaveCount(2)
  await carousel.getByRole('button', { name: 'Previous featured furniture' }).click()
  await expect(currentCard).toContainText('Dining Table Set')
})
test('furniture collections advance one card at a time from right to left', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const carousel = page.getByRole('group', { name: 'Furniture collections' })
  const currentCard = carousel.locator('.featured-slide[aria-hidden="false"]')
  await carousel.scrollIntoViewIfNeeded()
  await expect(currentCard).toHaveCount(1)
  await expect(currentCard).toContainText('Sofas')
  await expect(currentCard).toContainText('Wardrobes', { timeout: 9000 })
  await expect(carousel.locator('.featured-track')).toHaveAttribute('data-direction', 'left')
  await carousel.getByRole('button', { name: 'Previous furniture collections' }).click()
  await expect(currentCard).toContainText('Sofas')
  await expect(carousel.getByRole('button')).toHaveCount(2)
})
test('mobile drawer and catalogue filters work without the extra bars', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Open menu' }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await expect(page.locator('.utility, .mobile-bottom')).toHaveCount(0)
  await page.getByRole('dialog').getByRole('link', { name: 'Collections', exact: true }).click()
  await page.getByRole('button', { name: 'Filter & sort' }).click()
  await page.locator('.filter-sheet select[name="category"]').selectOption('bedroom')
  await page.locator('.filter-sheet button').filter({ hasText: 'Apply filters' }).click()
  await expect(page).toHaveURL(/category=bedroom/)
  await expect(page.locator('.piece')).toHaveCount(3)
})
test('administrator can sign in and access content editors', async ({ page }) => {
  const { email, password } = await localCredentials()
  await page.goto('/admin/login')
  await page.locator('input[type=email]').fill(email)
  await page.locator('input[type=password]').fill(password)
  await page.locator('button[type=submit]').click()
  await expect(page.getByRole('heading', { name: 'Showroom dashboard' })).toBeVisible()
  await page.goto('/admin/homepage')
  await expect(page.getByText('Home', { exact: true }).first()).toBeVisible()
  await page.goto('/admin/settings/contact')
  await expect(page.getByText('Contact & location', { exact: true }).first()).toBeVisible()
})
test('admin can add and publish a category and product from the list controls', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await signIn(page.request)
  const suffix = crypto.randomUUID().slice(0, 8)
  const category = { title: 'Test collection ' + suffix, slug: 'test-collection-' + suffix }
  const product = { title: 'Test furniture ' + suffix, slug: 'test-furniture-' + suffix }
  try {
    await page.goto('/admin/collections/categories')
    await page.locator('.list-controls').getByRole('link', { name: 'Add category' }).click()
    await expect(page).toHaveURL(/\/categories\/create$/)
    await page.locator('input[name="title"]').fill(category.title)
    await page.locator('input[name="slug"]').fill(category.slug)
    await page.getByRole('button', { name: /^Publish(?: changes)?$/ }).click()
    await expect(page).toHaveURL(/\/categories\/\d+$/)

    await page.goto('/admin/collections/products')
    await page.locator('.list-controls').getByRole('link', { name: 'Add product' }).click()
    await expect(page).toHaveURL(/\/products\/create$/)
    await page.locator('input[name="title"]').fill(product.title)
    await page.locator('input[name="slug"]').fill(product.slug)
    await page.locator('.field-type.relationship').getByRole('combobox').fill(category.title)
    await page.getByRole('option', { name: category.title, exact: true }).click()
    await page.getByRole('button', { name: /^Publish(?: changes)?$/ }).click()
    await expect(page).toHaveURL(/\/products\/\d+$/)

    await page.goto('/collections/' + category.slug)
    await expect(page.getByRole('heading', { name: category.title })).toBeVisible()
    await expect(page.getByRole('link', { name: new RegExp(product.title) })).toBeVisible()
  } finally {
    for (const [collection, record] of [
      ['products', product],
      ['categories', category],
    ] as const) {
      const response = await page.request.get('/api/' + collection, {
        params: { 'where[slug][equals]': record.slug, draft: true },
      })
      const { docs } = await response.json()
      if (docs?.[0]) await page.request.delete('/api/' + collection + '/' + docs[0].id)
    }
  }
})
test('sofa subcategories appear after choosing Sofas and publish with the product', async ({
  page,
}) => {
  await signIn(page.request)
  const suffix = crypto.randomUUID().slice(0, 8)
  const slug = 'test-sofa-' + suffix
  try {
    await page.goto('/admin/collections/products/create')
    const subtype = page
      .locator('.field-type.relationship')
      .filter({ hasText: 'Subcategories (optional)' })
    await expect(subtype).toHaveCount(0)
    await page.locator('input[name="title"]').fill('Test sofa ' + suffix)
    await page.locator('input[name="slug"]').fill(slug)
    const mainCategory = page.locator('.field-type.relationship').getByRole('combobox')
    await mainCategory.fill('Sofas')
    await page.getByRole('option', { name: 'Sofas', exact: true }).click()
    await subtype.getByRole('combobox').click()
    await expect(page.getByRole('option', { name: 'Upholstered Sofa', exact: true })).toBeVisible()
    await page.getByRole('option', { name: 'Wooden Sofa', exact: true }).click()
    await page.getByRole('button', { name: /^Publish(?: changes)?$/ }).click()
    await expect(page).toHaveURL(/\/products\/\d+$/)

    await page.goto('/products/' + slug)
    await expect(page.getByText('Wooden Sofa', { exact: true }).first()).toBeVisible()
    await page.goto('/collections/wooden-sofa')
    await expect(page.getByRole('link', { name: new RegExp('Test sofa ' + suffix) })).toBeVisible()
  } finally {
    const result = await page.request.get('/api/products', {
      params: { 'where[slug][equals]': slug, draft: true },
    })
    const { docs } = await result.json()
    if (docs?.[0]) await page.request.delete('/api/products/' + docs[0].id)
  }
})
test('mobile admin drawer, product list and editor use the showroom theme', async ({ page }) => {
  await page.setViewportSize({ width: 415, height: 866 })
  await page.emulateMedia({ colorScheme: 'dark' })
  await signIn(page.request)
  await page.goto('/admin')
  await expect(page.locator('.admin-masthead')).toBeVisible()
  await page.locator('.app-header__mobile-nav-toggler').click()
  const drawer = page.locator('.nav__wrap')
  await expect(drawer.locator('.admin-nav-brand')).toBeVisible()
  await expect(
    drawer.getByText(/^(Administration|Enquiries|Attachments|Audit Logs|Users)$/),
  ).toHaveCount(0)
  await expect(page.locator('aside.nav')).toHaveCSS('background-color', 'rgb(251, 248, 242)')
  const catalogueGroup = drawer.getByRole('button', { name: 'Catalogue' })
  if (!(await drawer.getByRole('link', { name: 'Products', exact: true }).isVisible()))
    await catalogueGroup.click()
  await drawer.getByRole('link', { name: 'Products', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Products', exact: true })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Add product', exact: true })).toBeVisible()
  await expect(page.locator('.admin-masthead')).toBeVisible()
  await page.getByRole('link', { name: 'Wooden Cot', exact: true }).click()
  await expect(page.locator('input[name="title"]')).toHaveValue('Wooden Cot')
  await expect(page.locator('.admin-masthead')).toBeVisible()
})
test('all enquiry forms open WhatsApp with the submitted details', async ({ page, request }) => {
  const obsolete = await request.post('/api/enquiry')
  expect(obsolete.status()).toBe(410)
  await page.route(
    (url) => url.hostname === 'wa.me',
    (route) => route.fulfill({ body: 'WhatsApp handoff' }),
  )
  const cases = [
    { path: '/contact', kind: 'General', fields: {}, details: 'Enquiry type: General' },
    { path: '/enquiry', kind: 'General', fields: {}, details: 'Enquiry type: General' },
    {
      path: '/enquiry?product=Wooden%20Cot',
      kind: 'Product',
      fields: {},
      details: 'Product reference: Wooden Cot',
    },
    {
      path: '/custom-furniture',
      kind: 'Custom size',
      fields: { width: '90', height: '80', depth: '55', quantity: '1', location: 'Darasuram' },
      details: 'Dimensions (W × H × D): 90 × 80 × 55 cm',
    },
    {
      path: '/bulk-orders',
      kind: 'Bulk order',
      fields: { organization: 'Verification studio', quantity: '4', location: 'Kumbakonam' },
      details: 'Organization: Verification studio',
    },
  ]
  for (const { path, kind, fields, details } of cases) {
    await page.goto(path)
    const form = page.locator('.enquiry-form')
    const whatsapp = new URL(
      (await page.locator('footer a[href^="https://wa.me/"]').first().getAttribute('href')) || '',
    )
    await expect(form.locator('input[type="file"]')).toHaveCount(0)
    await form.locator('[name="name"]').fill('Local verification')
    await form.locator('[name="phone"]').fill('+91 90000 00273')
    await form.locator('[name="message"]').fill('Please share current availability.')
    await form.locator('[name="consent"]').check()
    if (kind === 'Custom size' || kind === 'Bulk order') {
      await form.locator('[name="category"]').selectOption({ index: 1 })
      for (const [field, value] of Object.entries(fields))
        await form.locator('[name="' + field + '"]').fill(value)
    }
    await form.getByRole('button', { name: 'Continue to WhatsApp' }).click()
    await page.waitForURL((url) => url.hostname === 'wa.me')
    const target = new URL(page.url())
    expect(target.pathname).toBe(whatsapp.pathname)
    expect(target.searchParams.get('text')).toContain(details)
    expect(target.searchParams.get('text')).toContain('Please share current availability.')
  }
})
test('published redirects take effect without a rebuild', async ({ request }) => {
  await signIn(request)
  const fromPath = '/test-redirect-' + crypto.randomUUID()
  const res = await request.post('/api/redirects', {
    data: { fromPath, toPath: '/collections', enabled: true, permanent: true },
  })
  expect(res.ok(), await res.text()).toBeTruthy()
  const { doc } = await res.json()
  try {
    const redirect = await request.get(fromPath, { maxRedirects: 0 })
    expect(redirect.status()).toBe(308)
    expect(redirect.headers()['location']).toBe('/collections')
  } finally {
    await request.delete('/api/redirects/' + doc.id)
  }
})
