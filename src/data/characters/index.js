import { parseFrontMatter, requireFields } from '../front-matter'

const profileFiles = import.meta.glob('./*.md', {
  eager: true,
  import: 'default',
  query: '?raw',
})

const requiredFields = ['slug', 'name', 'japaneseName', 'role', 'accent']

const parseProfile = (source, path) => {
  const { metadata, content } = parseFrontMatter(source, path, 'Character profile')
  requireFields(metadata, requiredFields, path, 'Character profile')

  if (!/^#[0-9a-f]{6}$/i.test(metadata.accent)) {
    throw new Error(`Character profile requires a #rrggbb accent: ${path}`)
  }

  for (const field of ['image']) {
    if (field in metadata && !/^https:\/\/\S+$/.test(metadata[field])) {
      throw new Error(`Character profile ${field} must be an https URL: ${path}`)
    }
  }

  if (!content) {
    throw new Error(`Character profile requires an introduction: ${path}`)
  }

  return { ...metadata, content }
}

const characters = Object.entries(profileFiles)
  .map(([path, source]) => parseProfile(source, path))
  .sort((first, second) => first.order - second.order)

export { characters }
export default characters
