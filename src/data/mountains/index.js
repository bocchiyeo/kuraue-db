import { parseFrontMatter, requireFields } from '../front-matter'

const profileFiles = import.meta.glob('./*.md', {
  eager: true,
  import: 'default',
  query: '?raw',
})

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

const parseProfile = (source, path) => {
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

  return { ...metadata, content }
}

const mountains = Object.entries(profileFiles)
  .map(([path, source]) => parseProfile(source, path))
  .sort((first, second) => first.order - second.order)

export { mountains }
export default mountains
