'use client'
import { useState } from 'react'
import { groupNames, type Settings, type Entry } from '@/lib/design'
import { enquirySchema, enquiryWhatsAppLink } from '@/lib/enquiry'
import { WhatsIcon } from './Shell'
export function EnquiryForm({
  s,
  categories,
  initial = 'General',
  product = '',
}: {
  s: Settings
  categories: Entry[]
  initial?: string
  product?: string
}) {
  const [kind, setKind] = useState(initial)
  const [error, setError] = useState('')
  const field = (label: string, name: string, type = 'text', required = false) => (
    <label>
      {label}
      {required ? ' *' : ''}
      <input
        name={name}
        type={type}
        required={required}
        maxLength={200}
        min={type === 'number' ? 0.01 : undefined}
        step={type === 'number' ? 'any' : undefined}
      />
    </label>
  )
  return (
    <form
      className="enquiry-form"
      onSubmit={(e) => {
        e.preventDefault()
        setError('')
        const result = enquirySchema.safeParse(Object.fromEntries(new FormData(e.currentTarget)))
        if (!result.success) {
          setError(
            result.error.issues
              .map(({ path, message }) =>
                message === 'This field is required.'
                  ? 'Please complete ' + path.join(' ') + '.'
                  : message,
              )
              .join(' '),
          )
          return
        }
        const link = enquiryWhatsAppLink(s, result.data)
        if (link.length > 8000) {
          setError('Please shorten your requirements so they fit in one WhatsApp message.')
          return
        }
        window.location.assign(link)
      }}
    >
      <h2>
        {kind === 'Bulk order'
          ? 'Request a bulk quote'
          : kind === 'Custom size'
            ? 'Share your dimensions'
            : 'Send an enquiry'}
      </h2>
      <div className="form-grid">
        {field('Your name', 'name', 'text', true)}
        {field('Phone number', 'phone', 'tel', true)}
        {field('Email address', 'email', 'email', ['Custom size', 'Bulk order'].includes(kind))}
        <label>
          Enquiry type
          <select name="kind" value={kind} onChange={(e) => setKind(e.target.value)}>
            {groupNames.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        <label>
          Furniture category
          <select name="category" defaultValue="">
            <option value="">Select a collection</option>
            {categories.map((c) => (
              <option key={c.id}>{c.title}</option>
            ))}
          </select>
        </label>
        {(product || kind === 'Product' || kind === 'Custom size') && (
          <label>
            Product reference
            <input name="product" defaultValue={product} />
          </label>
        )}
        {kind === 'Bulk order' && (
          <>
            {field('Organization', 'organization', 'text')}
            {field('Required date', 'date', 'date')}
          </>
        )}
        {(kind === 'Custom size' || kind === 'Bulk order') && (
          <>
            {field('Quantity', 'quantity', 'number')}
            {field('Delivery location', 'location', 'text')}
          </>
        )}
        {kind === 'Custom size' && (
          <>
            {field('Width', 'width', 'number')}
            {field('Height', 'height', 'number')}
            {field('Length or depth', 'depth', 'number')}
            <label>
              Measurement unit
              <select name="unit">
                <option>cm</option>
                <option>in</option>
                <option>ft</option>
                <option>mm</option>
              </select>
            </label>
            {field('Material preference', 'material')}
            {field('Colour preference', 'colour')}
            {field('Budget range', 'budget')}
          </>
        )}
      </div>
      <label>
        Tell us about your requirements{['Custom size', 'Bulk order'].includes(kind) ? '' : ' *'}
        <textarea
          name="message"
          required={!['Custom size', 'Bulk order'].includes(kind)}
          minLength={['Custom size', 'Bulk order'].includes(kind) ? undefined : 5}
          maxLength={1000}
          rows={4}
        />
      </label>
      <label className="check">
        <input type="checkbox" name="consent" required />I agree to be contacted about this enquiry.
      </label>
      <a className="fine" href="/privacy-policy">
        Privacy policy
      </a>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <p className="fine">
        Your details open as a draft in WhatsApp. Tap Send there to contact the showroom.
      </p>
      <button className="btn whatsapp">
        <WhatsIcon />
        Continue to WhatsApp
      </button>
    </form>
  )
}
