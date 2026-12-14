import { Navigate, useParams } from 'react-router-dom'
import { BauhausAccent } from '../components/BauhausAccent'
import { PhotoLightboxGallery } from '../components/PhotoLightboxGallery'
import { usePageMeta } from '../hooks/usePageMeta'
import { useTranslation } from '../i18n/I18nContext'
import { EXHIBITION_GALLERY_IMAGES } from '../lib/exhibitionGallery'
import {
  EXHIBITION_SECTION_LABEL_KEYS,
  exhibitionPath,
  isExhibitionSectionSlug,
  type ExhibitionSectionSlug,
} from '../lib/exhibitionSections'
import {
  OPENING_GALLERY_DRINCEANU,
  OPENING_GALLERY_FASUI,
} from '../lib/openingGalleries'
import { RELATED_EVENTS_GALLERY_IMAGES } from '../lib/relatedEventsGallery'
import { absoluteUrl } from '../lib/site'

function exhibitionSectionMeta(
  section: ExhibitionSectionSlug,
  page: ReturnType<typeof useTranslation>['t']['exhibitionPage'],
) {
  switch (section) {
    case 'general':
      return {
        description: page.seoGeneralDescription,
        image: absoluteUrl('/exhibition/poster.jpg'),
      }
    case 'opening':
      return {
        description: page.seoOpeningDescription,
        image: absoluteUrl(OPENING_GALLERY_FASUI[0] ?? '/exhibition/poster.jpg'),
      }
    case 'related-events':
      return {
        description: page.seoRelatedEventsDescription,
        image: absoluteUrl(
          RELATED_EVENTS_GALLERY_IMAGES[0] ?? '/exhibition/poster.jpg',
        ),
      }
  }
}

export function ExhibitionPage() {
  const { t } = useTranslation()
  const { section: sectionParam } = useParams()
  const { exhibition: expo, exhibitionPage: page } = t
  const section =
    sectionParam && isExhibitionSectionSlug(sectionParam) ? sectionParam : null

  const sectionTitle = section
    ? t.nav[EXHIBITION_SECTION_LABEL_KEYS[section]]
    : page.heading
  const sectionMeta = section ? exhibitionSectionMeta(section, page) : null

  usePageMeta({
    title: `${sectionTitle} — ${page.heading} — ${t.architect.name}`,
    description: sectionMeta?.description || expo.title || page.lead,
    path: section ? exhibitionPath(section) : exhibitionPath('general'),
    image: sectionMeta?.image,
  })

  if (!section) {
    return <Navigate to={exhibitionPath('general')} replace />
  }

  return (
    <div className="exhibition-page">
      {section === 'general' ? (
        <>
          <section className="hero page-section">
            <div className="container">
              <BauhausAccent />
              <h2 className="hero__exhibition-title">
                {expo.title
                  .split(/\s+[—–-]\s+/)
                  .map((line, index) => (
                    <span key={index}>
                      {index > 0 ? <br /> : null}
                      {line}
                    </span>
                  ))}
              </h2>
              <div className="hero__meta">
                <span>{expo.dates}</span>
                <span>
                  {expo.venue}
                  {expo.city ? `, ${expo.city}` : ''}
                </span>
              </div>
              <figure className="hero__poster">
                <img
                  src="/exhibition/poster.jpg"
                  alt={page.posterAlt}
                  loading="eager"
                  decoding="async"
                />
              </figure>
            </div>
          </section>

          <section className="statement page-section">
            <div className="container statement__inner">
              <h2>{page.statement}</h2>
              <div className="statement__text">
                {expo.statement.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            </div>
          </section>

          <section className="about-team page-section">
            <div className="container statement__inner">
              <h2>{page.teamHeading}</h2>
              <div className="about-team__grid">
                <div className="about-team__column">
                  <div className="about-team__block">
                    <span className="label">{page.researchHeading}</span>
                    <ul className="about-team__list">
                      {page.researchTeam.map((name) => (
                        <li key={name}>{name}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="about-team__block">
                    <span className="label">{page.designHeading}</span>
                    <ul className="about-team__list">
                      {page.designTeam.map((name) => (
                        <li key={name}>{name}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="about-team__column">
                  <div className="about-team__block">
                    <span className="label">{page.collaboratorsHeading}</span>
                    <ul className="about-team__list about-team__list--groups">
                      {page.collaborators.map((group) => (
                        <li key={group.role} className="about-team__group">
                          <span className="about-team__group-role">
                            {group.role}
                          </span>
                          <ul className="about-team__list">
                            {group.people.map((person) => (
                              <li key={person}>{person}</li>
                            ))}
                          </ul>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="photo-gallery page-section">
            <div className="container">
              <div className="photo-gallery__header">
                <h2>{page.galleryHeading}</h2>
                <p className="photo-gallery__credit">{page.galleryPhotographer}</p>
              </div>
              <PhotoLightboxGallery
                images={EXHIBITION_GALLERY_IMAGES}
                title={page.galleryHeading}
                imageAlt={page.galleryImageAlt}
                prevLabel={t.projectPage.prev}
                nextLabel={t.projectPage.next}
                closeLabel={t.projectPage.close}
              />
            </div>
          </section>

          <section className="virtual-tour page-section">
            <div className="container statement__inner">
              <h2>{page.virtualTourHeading}</h2>
              <p className="virtual-tour__soon">{page.virtualTourSoon}</p>
            </div>
          </section>

          <section className="statement page-section statement--alt exhibition-funding">
            <div className="container statement__inner">
              <h2>{page.fundingHeading}</h2>
              <div className="exhibition-funding__content">
                <div className="statement__text statement__text--single">
                  {page.funding.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>
                <ul className="exhibition-funding__logos">
                  <li>
                    <a
                      href="https://oar.archi/"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <img
                        src="/exhibition/logos/oar.svg"
                        alt={page.logoOarAlt}
                      />
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://cultural.oar.archi/"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <img
                        src="/exhibition/logos/timbru.svg"
                        alt={page.logoTimbruAlt}
                      />
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://www.oar-bucuresti.ro/"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <img
                        src="/exhibition/logos/oar-bucuresti.svg"
                        alt={page.logoOarBucurestiAlt}
                      />
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://www.uniuneaarhitectilor.ro/"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <img
                        src="/exhibition/logos/uar.svg"
                        alt={page.logoUarAlt}
                      />
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://www.uauim.ro/"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <img
                        src="/exhibition/logos/uauim.svg"
                        alt={page.logoUauimAlt}
                      />
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://sacbucharest.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <img
                        src="/exhibition/logos/sac.svg"
                        alt={page.logoSacAlt}
                      />
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </section>
        </>
      ) : null}

      {section === 'opening' ? (
        <>
          <section className="statement page-section">
            <div className="container statement__inner">
              <h2>{page.opening}</h2>
              <p className="photo-gallery__credit">{page.openingLead}</p>
            </div>
          </section>

          <section className="opening-photographer page-section">
            <div className="container">
              <p className="opening-photographer__credit">
                {page.openingPhotoFasui}
              </p>
              <PhotoLightboxGallery
                images={OPENING_GALLERY_FASUI}
                title={page.openingPhotoFasui}
                imageAlt={page.openingImageAltFasui}
                prevLabel={t.projectPage.prev}
                nextLabel={t.projectPage.next}
                closeLabel={t.projectPage.close}
              />
            </div>
          </section>

          <section className="opening-photographer page-section">
            <div className="container">
              <p className="opening-photographer__credit">
                {page.openingPhotoDrinceanu}
              </p>
              <PhotoLightboxGallery
                images={OPENING_GALLERY_DRINCEANU}
                title={page.openingPhotoDrinceanu}
                imageAlt={page.openingImageAltDrinceanu}
                prevLabel={t.projectPage.prev}
                nextLabel={t.projectPage.next}
                closeLabel={t.projectPage.close}
              />
            </div>
          </section>
        </>
      ) : null}

      {section === 'related-events' ? (
        <>
          <section className="statement page-section">
            <div className="container statement__inner">
              <h2>{t.nav.exhibitionRelatedEvents}</h2>
              <p className="photo-gallery__credit">{page.relatedEventsLead}</p>
            </div>
          </section>

          <section className="opening-photographer page-section">
            <div className="container">
              <PhotoLightboxGallery
                images={RELATED_EVENTS_GALLERY_IMAGES}
                title={t.nav.exhibitionRelatedEvents}
                imageAlt={page.relatedEventsImageAlt}
                prevLabel={t.projectPage.prev}
                nextLabel={t.projectPage.next}
                closeLabel={t.projectPage.close}
              />
            </div>
          </section>
        </>
      ) : null}
    </div>
  )
}

export function ExhibitionIndexRedirect() {
  return <Navigate to={exhibitionPath('general')} replace />
}
