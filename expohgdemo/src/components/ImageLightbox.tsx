import { useEffect, useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

type ImageLightboxProps = {
  images: string[]
  index: number
  title: string
  prevLabel: string
  nextLabel: string
  closeLabel: string
  getAlt: (index: number) => string
  onIndexChange: (index: number) => void
  onClose: () => void
  placeholderLabel?: string
}

export function ImageLightbox({
  images,
  index,
  title,
  prevLabel,
  nextLabel,
  closeLabel,
  getAlt,
  onIndexChange,
  onClose,
  placeholderLabel,
}: ImageLightboxProps) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const ignoreScrollRef = useRef(false)
  const indexRef = useRef(index)
  const onIndexChangeRef = useRef(onIndexChange)
  const onCloseRef = useRef(onClose)

  indexRef.current = index
  onIndexChangeRef.current = onIndexChange
  onCloseRef.current = onClose

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialogRef.current?.focus({ preventScroll: true })

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        onCloseRef.current()
        return
      }

      const total = images.length
      if (total === 0) return

      if (event.key === 'ArrowLeft' || event.key === 'Left') {
        event.preventDefault()
        event.stopPropagation()
        const current = indexRef.current
        onIndexChangeRef.current((current - 1 + total) % total)
        return
      }

      if (event.key === 'ArrowRight' || event.key === 'Right') {
        event.preventDefault()
        event.stopPropagation()
        const current = indexRef.current
        onIndexChangeRef.current((current + 1) % total)
      }
    }

    window.addEventListener('keydown', onKeyDown, true)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown, true)
    }
  }, [images.length])

  useLayoutEffect(() => {
    const track = trackRef.current
    if (!track) return

    const slide = track.children[index] as HTMLElement | undefined
    if (!slide) return

    const targetLeft = slide.offsetLeft
    if (Math.abs(track.scrollLeft - targetLeft) < 2) return

    ignoreScrollRef.current = true
    const wraps = Math.abs(track.scrollLeft - targetLeft) > track.clientWidth * 1.1
    track.scrollTo({
      left: targetLeft,
      behavior: wraps ? 'auto' : 'smooth',
    })

    const timeoutId = window.setTimeout(() => {
      ignoreScrollRef.current = false
    }, wraps ? 50 : 350)

    return () => window.clearTimeout(timeoutId)
  }, [index])

  function step(direction: -1 | 1) {
    if (images.length === 0) return
    onIndexChange((index + direction + images.length) % images.length)
  }

  function handleScroll() {
    const track = trackRef.current
    if (!track || ignoreScrollRef.current || images.length === 0) return

    const slideWidth = track.clientWidth
    if (slideWidth <= 0) return

    const next = Math.round(track.scrollLeft / slideWidth)
    if (next >= 0 && next < images.length && next !== indexRef.current) {
      onIndexChange(next)
    }
  }

  return createPortal(
    <div
      ref={dialogRef}
      className="project-slider-fs"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      tabIndex={-1}
      onClick={onClose}
    >
      <button
        type="button"
        className="project-slider-fs__close"
        onClick={onClose}
        aria-label={closeLabel}
      />

      <button
        type="button"
        className="project-slider-fs__nav project-slider-fs__nav--prev"
        onClick={(event) => {
          event.stopPropagation()
          step(-1)
        }}
        aria-label={prevLabel}
      >
        ←
      </button>

      <div
        ref={trackRef}
        className="project-slider-fs__track"
        onClick={(event) => event.stopPropagation()}
        onScroll={handleScroll}
      >
        {images.map((src, imageIndex) => (
          <div
            key={`${src || 'placeholder'}-${imageIndex}`}
            className="project-slider-fs__slide"
          >
            {src ? (
              <img
                className="project-slider-fs__image"
                src={src}
                alt={getAlt(imageIndex)}
                draggable={false}
                loading={Math.abs(imageIndex - index) <= 1 ? 'eager' : 'lazy'}
              />
            ) : (
              <div
                className="project-slider-fs__placeholder"
                role="img"
                aria-label={
                  placeholderLabel
                    ? `${placeholderLabel} ${title}`
                    : getAlt(imageIndex)
                }
              />
            )}
          </div>
        ))}
      </div>

      <p className="project-slider-fs__count" aria-live="polite">
        {index + 1} / {images.length}
      </p>

      <button
        type="button"
        className="project-slider-fs__nav project-slider-fs__nav--next"
        onClick={(event) => {
          event.stopPropagation()
          step(1)
        }}
        aria-label={nextLabel}
      >
        →
      </button>
    </div>,
    document.body,
  )
}
