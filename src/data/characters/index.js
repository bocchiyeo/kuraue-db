import { parseCharacterProfile } from './parse.js'

const profileFiles = import.meta.glob('./*.md', {
  eager: true,
  import: 'default',
  query: '?raw',
})

const characters = Object.entries(profileFiles)
  .map(([path, source]) => parseCharacterProfile(source, path))
  .sort((first, second) => first.order - second.order)

export { characters }
export default characters
