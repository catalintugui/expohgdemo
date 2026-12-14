function galleryPaths(folder: string, count: number) {
  return Array.from(
    { length: count },
    (_, index) =>
      `/exhibition/opening/${folder}/${String(index + 1).padStart(3, '0')}.jpg`,
  )
}

export const OPENING_GALLERY_FASUI = galleryPaths('fasui', 158)
export const OPENING_GALLERY_DRINCEANU = galleryPaths('drinceanu', 32)
