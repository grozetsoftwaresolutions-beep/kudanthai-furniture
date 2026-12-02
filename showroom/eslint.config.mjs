import next from 'eslint-config-next/core-web-vitals'
import ts from 'eslint-config-next/typescript'
const config = [
  ...next,
  ...ts,
  {
    ignores: [
      '.next/**',
      '.runtime/**',
      'src/migrations/**',
      'src/payload-types.ts',
      'src/app/(cms)/admin/importMap.js',
      'test-results/**',
      'next-env.d.ts',
    ],
  },
  { rules: { '@next/next/no-img-element': 'off', '@next/next/no-html-link-for-pages': 'off' } },
]
export default config
