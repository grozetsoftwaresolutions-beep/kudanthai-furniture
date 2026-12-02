import '../brand-fonts'
import '../brand.css'
import './showroom.css'
import '@/components/Theme.css'
import { Header, Footer } from '@/components/Shell'
import { settings, entries } from '@/lib/data'
import { draftMode } from 'next/headers'
export const dynamic = 'force-dynamic'
export default async function Layout({ children }: { children: React.ReactNode }) {
  const [s, cats, draft] = await Promise.all([settings(), entries('categories'), draftMode()])
  return (
    <html
      lang="en"
      data-theme={s.accent}
      data-bg={s.backgroundTone}
      data-secondary={s.secondaryTone}
      data-highlight={s.highlightTone}
      data-font={s.fontPreset}
      data-header={s.headerPreset}
      data-footer={s.footerPreset}
      data-card={s.cardPreset}
      data-button={s.buttonPreset}
      data-radius={s.radiusPreset}
      data-motion={s.animations ? 'on' : 'off'}
    >
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        {draft.isEnabled && (
          <div className="preview-bar">
            Private draft preview · <a href="/preview?exit=1">Exit preview</a>
          </div>
        )}
        <Header s={s} cats={cats} />
        <main id="main">{children}</main>
        <Footer s={s} cats={cats} />
      </body>
    </html>
  )
}
