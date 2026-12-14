export const EXHIBITION_SECTION_SLUGS = [
  'general',
  'opening',
  'related-events',
] as const

export type ExhibitionSectionSlug = (typeof EXHIBITION_SECTION_SLUGS)[number]

export const EXHIBITION_SECTION_LABEL_KEYS: Record<
  ExhibitionSectionSlug,
  'exhibitionGeneral' | 'exhibitionOpening' | 'exhibitionRelatedEvents'
> = {
  general: 'exhibitionGeneral',
  opening: 'exhibitionOpening',
  'related-events': 'exhibitionRelatedEvents',
}

export const EXHIBITION_SECTIONS = EXHIBITION_SECTION_SLUGS.map((slug) => ({
  slug,
  labelKey: EXHIBITION_SECTION_LABEL_KEYS[slug],
}))

export function isExhibitionSectionSlug(
  value: string,
): value is ExhibitionSectionSlug {
  return EXHIBITION_SECTION_SLUGS.includes(value as ExhibitionSectionSlug)
}

export function exhibitionPath(slug: ExhibitionSectionSlug = 'general') {
  return `/exhibition/${slug}`
}
