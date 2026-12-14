import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

type PhotoLightboxGalleryProps = {
  images: string[]
  title: string
  imageAlt: string
  prevLabel: string
  nextLabel: string
  closeLabel: string
}

export function PhotoLightboxGallery({
  images,
  title,
  imageAlt,
  prevLabel,
  nextLabel,
  closeLabel,
}: PhotoLightboxGalleryProps) {
  const [fullscreenIndex, setFullscreenIndex] = useState<number | null>(null)
  const isFullscreen = fullscreenIndex !== null

  function stepFullscreen(direction: -1 | 1) {
    if (fullscreenIndex === null || images.length === 0) return
    setFullscreenIndex(
      (fullscreenIndex + direction + images.length) % images.length,
    )
  }

  useEffect(() => {
    if (!isFullscreen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setFullscreenIndex(null)
        return
      }

      if (images.length === 0) return

      if (event.key === 'ArrowLeft') {
        setFullscreenIndex((current) =>
          current === null
            ? current
            : (current - 1 + images.length) % images.length,
        )
      } else if (event.key === 'ArrowRight') {
        setFullscreenIndex((current) =>
          current === null ? current : (current + 1) % images.length,
        )
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isFullscreen, images.length])

  const fullscreenSrc =
    fullscreenIndex !== null ? images[fullscreenIndex] : null

  return (
    <>
      <div className="photo-gallery__grid">
        {images.map((src, index) => (
          <button
            key={src}
            type="button"
            className="photo-gallery__item photo-gallery__item--button"
            onClick={() => setFullscreenIndex(index)}
            aria-label={imageAlt.replace('{n}', String(index + 1))}
          >
            <img
              src={src}
              alt={imageAlt.replace('{n}', String(index + 1))}
              loading="lazy"
            />
          </button>
        ))}
      </div>

      {isFullscreen
        ? createPortal(
            <div
              className="project-slider-fs"
              role="dialog"
              aria-modal="true"
              aria-label={title}
              onClick={() => setFullscreenIndex(null)}
            >
              <button
                type="button"
                className="project-slider-fs__close"
                onClick={() => setFullscreenIndex(null)}
                aria-label={closeLabel}
              />

              <button
                type="button"
                className="project-slider-fs__nav project-slider-fs__nav--prev"
                onClick={(event) => {
                  event.stopPropagation()
                  stepFullscreen(-1)
                }}
                aria-label={prevLabel}
              >
                ←
              </button>

              <div
                className="project-slider-fs__stage"
                onClick={(event) => event.stopPropagation()}
              >
                {fullscreenSrc ? (
                  <img
                    className="project-slider-fs__image"
                    src={fullscreenSrc}
                    alt={imageAlt.replace(
                      '{n}',
                      String((fullscreenIndex ?? 0) + 1),
                    )}
                  />
                ) : null}
                <p className="project-slider-fs__count">
                  {(fullscreenIndex ?? 0) + 1} / {images.length}
                </p>
              </div>

              <button
                type="button"
                className="project-slider-fs__nav project-slider-fs__nav--next"
                onClick={(event) => {
                  event.stopPropagation()
                  stepFullscreen(1)
                }}
                aria-label={nextLabel}
              >
                →
              </button>
            </div>,
            document.body,
          )
        : null}
    </>
  )
}
