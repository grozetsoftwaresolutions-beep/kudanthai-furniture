import test from 'node:test'
import assert from 'node:assert/strict'
import { enquirySchema } from '../src/lib/enquiry'
import { destination, linkIsSafe, slugIsSafe, type Settings } from '../src/lib/design'
const example = {
  name: 'Test customer',
  phone: '+91 98765 43210',
  kind: 'General',
  email: '',
  consent: 'on',
  message: 'Please share available designs.',
}
test('general enquiries require valid contact and explicit consent', () => {
  assert.ok(enquirySchema.safeParse(example).success)
  for (const v of [{ phone: 'abcd' }, { consent: '' }, { message: '' }, { email: 'invalid email' }])
    assert.equal(enquirySchema.safeParse({ ...example, ...v }).success, false)
})
test('custom enquiries require dimensions and quantity', () => {
  const v = {
    ...example,
    kind: 'Custom size',
    width: '90',
    height: '80',
    depth: '55',
    quantity: '1',
    unit: 'cm',
    category: 'Bedroom',
    location: 'Darasuram',
  }
  assert.ok(enquirySchema.safeParse(v).success)
  assert.equal(enquirySchema.safeParse({ ...v, width: '-1' }).success, false)
})
test('bulk orders require organization, quantity and location', () => {
  const v = {
    ...example,
    kind: 'Bulk order',
    organization: 'Test studio',
    category: 'Office',
    quantity: '10',
    location: 'Kumbakonam',
  }
  assert.ok(enquirySchema.safeParse(v).success)
  assert.equal(enquirySchema.safeParse({ ...v, quantity: '0.5' }).success, false)
})
test('navigation destinations and content slugs are restricted', () => {
  for (const v of ['//example.com', 'javascript:alert(1)', '/\\other', 'data:image/png;base64,a'])
    assert.equal(linkIsSafe(v), false)
  for (const v of ['admin', 'api', 'a/b', 'Bad Name']) assert.equal(slugIsSafe(v), false)
  assert.ok(slugIsSafe('bedroom-furniture'))
  assert.ok(linkIsSafe('/collections?q=wood'))
})
test('contact links resolve from settings on every call', () => {
  const s = {
    phone: '+91 11111 11111',
    whatsapp: '+91 22222 22222',
    maps: 'https://maps.google.com/',
  } as Settings
  assert.equal(destination('@phone', s), 'tel:+911111111111')
  assert.equal(
    destination('@whatsapp', s, 'Sofa & desk'),
    'https://wa.me/912222222222?text=Sofa%20%26%20desk',
  )
  assert.equal(destination('@maps', s), s.maps)
})
