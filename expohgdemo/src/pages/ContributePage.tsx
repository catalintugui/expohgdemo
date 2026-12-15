import { BauhausAccent } from '../components/BauhausAccent'
import { usePageMeta } from '../hooks/usePageMeta'
import { useTranslation } from '../i18n/I18nContext'

export function ContributePage() {
  const { t } = useTranslation()
  const page = t.contributePage

  usePageMeta({
    title: page.seoTitle,
    description: page.seoDescription,
    path: '/contribute',
  })

  return (
    <>
      <section className="hero page-section">
        <div className="container hero__grid">
          <div>
            <BauhausAccent />
            <div className="hero__meta">
              <span>{page.metaLabel}</span>
            </div>
          </div>
          <p className="hero__lead">{page.heading}</p>
        </div>
      </section>

      <section className="statement page-section">
        <div className="container statement__inner">
          <h2>{page.sectionHeading}</h2>
          <div className="statement__text statement__text--single">
            {page.intro.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
            <p>{page.emailLine}</p>
            <a className="contribute-cta" href={`mailto:${page.email}`}>
              {page.cta}
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
