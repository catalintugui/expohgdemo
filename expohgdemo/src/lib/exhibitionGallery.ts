const EXHIBITION_GALLERY_COUNT = 14

export const EXHIBITION_GALLERY_IMAGES = Array.from(
  { length: EXHIBITION_GALLERY_COUNT },
  (_, index) =>
    `/exhibition/general/${String(index + 1).padStart(2, '0')}.jpg`,
)
