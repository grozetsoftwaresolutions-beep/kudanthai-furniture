import { z } from 'zod'
import { destination, groupNames, phoneIsSafe, type Settings } from './design'
export const legacyEnquiryPrivacy =
  'When you send an enquiry, we collect the details you provide to respond and discuss your furniture requirements. Access to enquiry records and reference photographs is restricted to authorized staff.'
export const enquiryPrivacy =
  'The enquiry form opens WhatsApp with the details you enter. The website does not save those details. If you send the message in WhatsApp, the showroom uses it to respond and discuss your furniture requirements.'
const optional = z.string().trim().max(200).optional().default('')
const measure = z.preprocess(
  (v) => (v === '' || v == null ? undefined : Number(v)),
  z.number().positive().max(1000000).optional(),
)
export const enquirySchema = z
  .object({
    kind: z.enum(groupNames),
    name: z.string().trim().min(2, 'Enter your name.').max(120),
    phone: z.string().trim().refine(phoneIsSafe, 'Enter a valid telephone number.'),
    email: z.union([z.email().max(200), z.literal('')]).optional(),
    message: z.string().trim().min(5, 'Please describe your requirements.').max(1000),
    category: optional,
    product: optional,
    consent: z.literal('on', { error: 'Contact consent is required.' }),
    organization: optional,
    location: optional,
    width: measure,
    height: measure,
    depth: measure,
    unit: z.enum(['cm', 'in', 'ft', 'mm']).optional(),
    quantity: z.preprocess(
      (v) => (v === '' || v == null ? undefined : Number(v)),
      z.number().int().positive().max(100000).optional(),
    ),
    material: optional,
    colour: optional,
    budget: optional,
    date: z.union([z.iso.date(), z.literal('')]).optional(),
  })
  .superRefine((v, ctx) => {
    const required = (field: keyof typeof v) => {
      if (!v[field])
        ctx.addIssue({ code: 'custom', path: [field], message: 'This field is required.' })
    }
    if (v.kind === 'Bulk order') {
      required('organization')
      required('quantity')
      required('location')
      required('category')
    }
    if (v.kind === 'Custom size') {
      for (const key of [
        'category',
        'width',
        'height',
        'depth',
        'quantity',
        'location',
        'unit',
      ] as const)
        required(key)
    }
  })

export function enquiryWhatsAppLink(settings: Settings, enquiry: z.output<typeof enquirySchema>) {
  const { kind, name, phone, email, category, product, quantity, location, message } = enquiry
  const fields = [
    ['Enquiry type', kind],
    ['Name', name],
    ['Phone', phone],
    ['Email', email],
    ['Furniture category', category],
    ['Product reference', product],
    ['Quantity', quantity],
    ['Delivery location', location],
    ['Organization', enquiry.organization],
    ['Required date', enquiry.date],
    [
      'Dimensions (W × H × D)',
      enquiry.unit && `${enquiry.width} × ${enquiry.height} × ${enquiry.depth} ${enquiry.unit}`,
    ],
    ['Material', enquiry.material],
    ['Colour', enquiry.colour],
    ['Budget', enquiry.budget],
    ['Requirements', message],
  ]
  const details = fields.filter(([, value]) => value).map(([label, value]) => `${label}: ${value}`)
  return destination('@whatsapp', settings, ['Hello ' + settings.name + ',', ...details].join('\n'))
}
