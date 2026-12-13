import { parseMountainProfile } from './parse.js'

const profileFiles = import.meta.glob('./*.md', {
  eager: true,
  import: 'default',
  query: '?raw',
})

const mountains = Object.entries(profileFiles)
  .map(([path, source]) => parseMountainProfile(source, path))
  .sort((first, second) => first.order - second.order)

export { mountains }
export default mountains
