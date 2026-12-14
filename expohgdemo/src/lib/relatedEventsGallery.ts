const RELATED_EVENTS_GALLERY_COUNT = 30

export const RELATED_EVENTS_GALLERY_IMAGES = Array.from(
  { length: RELATED_EVENTS_GALLERY_COUNT },
  (_, index) =>
    `/exhibition/related-events/${String(index + 1).padStart(2, '0')}.jpg`,
)
