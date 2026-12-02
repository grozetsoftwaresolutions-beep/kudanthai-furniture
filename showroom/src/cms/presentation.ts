import type { Field } from 'payload'
import { area, choice, textField, tick, upload } from './fields'
export const appearanceFields: Field[] = [
  choice('backgroundTone', ['ivory', 'cream', 'white'], 'ivory'),
  choice('secondaryTone', ['sand', 'linen', 'clay'], 'sand'),
  choice('highlightTone', ['antique-gold', 'champagne', 'copper'], 'antique-gold'),
  choice('fontPreset', ['heritage', 'editorial', 'modern'], 'heritage'),
  choice('headerPreset', ['spacious', 'compact'], 'spacious'),
  choice('footerPreset', ['standard', 'compact'], 'standard'),
  choice('cardPreset', ['editorial', 'bordered'], 'editorial'),
  choice('buttonPreset', ['classic', 'rounded'], 'classic'),
  choice('radiusPreset', ['soft', 'square', 'rounded'], 'soft'),
]
export const times: Field[] = [
  {
    name: 'dailyHours',
    label: 'Detailed opening hours',
    type: 'array',
    fields: [
      choice('day', ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']),
      textField('opens', 'Opening time'),
      textField('closes', 'Closing time'),
      tick('closed', 'Closed'),
      textField('note', 'Special hours or appointment note'),
    ],
  },
  area('locationNote', 'Visiting instructions'),
  upload('showroomPhoto', 'Showroom photograph'),
  { name: 'latitude', type: 'number', min: -90, max: 90 },
  { name: 'longitude', type: 'number', min: -180, max: 180 },
  {
    name: 'mapEmbed',
    type: 'text',
    label: 'Optional Google Maps embed URL',
    validate: (v: unknown) =>
      !v ||
      /^https:\/\/www\.google\.com\/maps\/embed[?/]/.test(String(v)) ||
      'Enter a Google Maps embed URL.',
  },
]
