// Pure validation and indexing helpers for src/data/climbs.json. Kept free of
// Vite-only APIs (import.meta.glob) so scripts/validate-content.mjs can run it
// directly in Node.

const isPlainObject = (value) => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  const proto = Object.getPrototypeOf(value)
  return proto === Object.prototype || proto === null
}

export const findDuplicateJsonKeys = (rawJson) => {
  const duplicates = []
  const seen = new Set()
  let depth = 0
  let i = 0

  while (i < rawJson.length) {
    const ch = rawJson[i]

    if (ch === '"') {
      const start = i
      i += 1
      while (i < rawJson.length) {
        if (rawJson[i] === '\\') {
          i += 2
          continue
        }
        if (rawJson[i] === '"') {
          i += 1
          break
        }
        i += 1
      }

      if (depth === 1) {
        let j = i
        while (j < rawJson.length && /\s/.test(rawJson[j])) j += 1
        if (rawJson[j] === ':') {
          const key = JSON.parse(rawJson.slice(start, i))
          if (seen.has(key)) duplicates.push(key)
          else seen.add(key)
        }
      }
      continue
    }

    if (ch === '{' || ch === '[') depth += 1
    else if (ch === '}' || ch === ']') depth -= 1

    i += 1
  }

  return duplicates
}

export const validateClimbs = (climbsData, mountainSlugs, characterSlugs) => {
  if (!isPlainObject(climbsData)) {
    return [
      'src/data/climbs.json: must be a JSON object mapping mountain slugs to climber slug arrays',
    ]
  }

  const mountainSet = mountainSlugs instanceof Set ? mountainSlugs : new Set(mountainSlugs)
  const characterSet = characterSlugs instanceof Set ? characterSlugs : new Set(characterSlugs)
  const coveredMountains = new Set()
  const errors = []

  for (const [mountainSlug, climberSlugs] of Object.entries(climbsData)) {
    if (!mountainSet.has(mountainSlug)) {
      errors.push(`src/data/climbs.json: unknown mountain slug "${mountainSlug}"`)
    } else {
      coveredMountains.add(mountainSlug)
    }

    if (!Array.isArray(climberSlugs) || climberSlugs.length === 0) {
      errors.push(
        `src/data/climbs.json: "${mountainSlug}" must map to a non-empty array of character slugs`,
      )
      continue
    }

    const seen = new Set()

    for (const climberSlug of climberSlugs) {
      if (typeof climberSlug !== 'string' || !climberSlug) {
        errors.push(
          `src/data/climbs.json: "${mountainSlug}" contains a non-string or empty character slug`,
        )
        continue
      }

      if (!characterSet.has(climberSlug)) {
        errors.push(
          `src/data/climbs.json: "${mountainSlug}" references unknown character slug "${climberSlug}"`,
        )
      }

      if (seen.has(climberSlug)) {
        errors.push(
          `src/data/climbs.json: "${mountainSlug}" lists duplicate character slug "${climberSlug}"`,
        )
      }

      seen.add(climberSlug)
    }
  }

  for (const mountainSlug of [...mountainSet].sort()) {
    if (!coveredMountains.has(mountainSlug)) {
      errors.push(`src/data/climbs.json: missing climb entry for mountain "${mountainSlug}"`)
    }
  }

  return errors
}

export const buildClimbIndexes = (climbsData, mountains, characters) => {
  const mountainBySlug = new Map(mountains.map((mountain) => [mountain.slug, mountain]))
  const characterBySlug = new Map(characters.map((character) => [character.slug, character]))
  const climbersByMountainSlug = new Map()
  const mountainsByCharacterSlug = new Map()
  const seenMountainsByCharacterSlug = new Map()

  if (isPlainObject(climbsData)) {
    for (const [mountainSlug, climberSlugs] of Object.entries(climbsData)) {
      const mountain = mountainBySlug.get(mountainSlug)

      if (!mountain || !Array.isArray(climberSlugs)) continue

      const seenClimbers = new Set()
      const resolvedClimbers = []

      for (const climberSlug of climberSlugs) {
        if (typeof climberSlug !== 'string' || seenClimbers.has(climberSlug)) continue
        const character = characterBySlug.get(climberSlug)
        if (!character) continue
        seenClimbers.add(climberSlug)
        resolvedClimbers.push(character)
      }

      resolvedClimbers.sort((first, second) => first.order - second.order)
      climbersByMountainSlug.set(mountainSlug, Object.freeze(resolvedClimbers))

      for (const character of resolvedClimbers) {
        let seenMountains = seenMountainsByCharacterSlug.get(character.slug)
        let list = mountainsByCharacterSlug.get(character.slug)

        if (!seenMountains) {
          seenMountains = new Set()
          seenMountainsByCharacterSlug.set(character.slug, seenMountains)
        }

        if (!list) {
          list = []
          mountainsByCharacterSlug.set(character.slug, list)
        }

        if (!seenMountains.has(mountain.slug)) {
          seenMountains.add(mountain.slug)
          list.push(mountain)
        }
      }
    }
  }

  for (const [slug, list] of mountainsByCharacterSlug.entries()) {
    list.sort((first, second) => first.order - second.order)
    mountainsByCharacterSlug.set(slug, Object.freeze(list))
  }

  return { climbersByMountainSlug, mountainsByCharacterSlug }
}
