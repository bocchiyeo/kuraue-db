// Pure parsing and validation for one profile file. Kept free of Vite-only
// APIs (import.meta.glob) so scripts/validate-content.mjs can run it in Node.
import { parseFrontMatter, requireFields } from '../front-matter.js'
import { DIFFICULTY_VALUES } from './filters.js'

const VALID_DIFFICULTIES = new Set(DIFFICULTY_VALUES)

const requiredFields = [
  'slug',
  'name',
  'japaneseName',
  'region',
  'elevation',
  'difficulty',
  'bestSeason',
  'episodes',
  'summary',
  'image',
]

export const parseMountainProfile = (source, path) => {
  const { metadata, content } = parseFrontMatter(source, path, 'Mountain profile')
  requireFields(metadata, requiredFields, path, 'Mountain profile')

  for (const episode of metadata.episodes.split(';')) {
    const match = episode
      .trim()
      .match(/^S([1-4])\s+Eps?\s+\d+(?:[–-]\d+)?(?:,\s*Eps?\s+\d+(?:[–-]\d+)?)*$/)

    if (!match) {
      throw new Error(`Invalid anime episode reference in mountain profile: ${path}`)
    }
  }

  if (!VALID_DIFFICULTIES.has(metadata.difficulty)) {
    throw new Error(
      `Invalid difficulty "${metadata.difficulty}" in mountain profile: ${path} (expected one of: ${DIFFICULTY_VALUES.join(', ')})`,
    )
  }

  return { ...metadata, content }
}
