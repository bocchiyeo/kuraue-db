// Pure parsing and validation for one profile file. Kept free of Vite-only
// APIs (import.meta.glob) so scripts/validate-content.mjs can run it in Node.
import { parseFrontMatter, requireFields } from '../front-matter.js'

const requiredFields = ['slug', 'name', 'japaneseName', 'role', 'accent']

export const parseCharacterProfile = (source, path) => {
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
