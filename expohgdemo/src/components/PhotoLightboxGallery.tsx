import { useState } from 'react'
import { ImageLightbox } from './ImageLightbox'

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

      {fullscreenIndex !== null ? (
        <ImageLightbox
          images={images}
          index={fullscreenIndex}
          title={title}
          prevLabel={prevLabel}
          nextLabel={nextLabel}
          closeLabel={closeLabel}
          getAlt={(imageIndex) =>
            imageAlt.replace('{n}', String(imageIndex + 1))
          }
          onIndexChange={(next) => setFullscreenIndex(next)}
          onClose={() => setFullscreenIndex(null)}
        />
      ) : null}
    </>
  )
}
