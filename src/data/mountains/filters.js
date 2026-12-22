// Pure filtering and URL query helpers for the mountain archive.
// Kept free of Vue and Vite-only APIs so scripts and node:test can import it directly.

export const DIFFICULTY_VALUES = Object.freeze([
  'Easy',
  'Easy to moderate',
  'Moderate',
  'Moderate to strenuous',
  'Strenuous',
])

export const DIFFICULTY_OPTIONS = Object.freeze([
  Object.freeze({ value: 'easy', label: 'Easy' }),
  Object.freeze({ value: 'moderate', label: 'Moderate' }),
  Object.freeze({ value: 'strenuous', label: 'Strenuous' }),
])

export const SEASON_OPTIONS = Object.freeze([
  Object.freeze({ value: 's1', label: 'Season 1' }),
  Object.freeze({ value: 's2', label: 'Season 2' }),
  Object.freeze({ value: 's3', label: 'Season 3' }),
  Object.freeze({ value: 's4', label: 'Next Summit' }),
])

export const EMPTY_FILTERS = Object.freeze({
  q: '',
  seasons: Object.freeze([]),
  difficulty: Object.freeze([]),
  climbers: Object.freeze([]),
})

const VALID_DIFFICULTY_LEVELS = DIFFICULTY_OPTIONS.map((option) => option.value)
const VALID_DIFFICULTY_SET = new Set(VALID_DIFFICULTY_LEVELS)
const VALID_SEASON_VALUES = SEASON_OPTIONS.map((option) => option.value)
export const MAX_QUERY_LENGTH = 100

/**
 * Splits a profile difficulty label (e.g. "Easy to moderate") into canonical
 * filter level values so range labels match both endpoints.
 */
export const difficultyLevels = (text) => {
  if (typeof text !== 'string') return []

  return text
    .toLocaleLowerCase()
    .split(' to ')
    .map((part) => part.trim())
    .filter((part) => VALID_DIFFICULTY_SET.has(part))
}

/**
 * Extracts normalized season keys (e.g. "s1", "s4") from a profile's episodes string.
 */
export const seasonsOf = (episodes) => {
  const result = new Set()
  if (typeof episodes !== 'string') return result

  for (const part of episodes.split(';')) {
    const match = part.trim().match(/^(S[1-4])\b/i)
    if (match) {
      result.add(match[1].toLocaleLowerCase())
    }
  }

  return result
}

const normalizeListQuery = (raw, allowedOrder, { lowerCase = false } = {}) => {
  const items = Array.isArray(raw) ? raw : [raw]
  const seen = new Set()

  for (const entry of items) {
    if (typeof entry !== 'string') continue
    for (const token of entry.split(',')) {
      const normalized = lowerCase ? token.trim().toLocaleLowerCase() : token.trim()
      if (normalized) seen.add(normalized)
    }
  }

  return allowedOrder.filter((value) => seen.has(value))
}

export const parseFilterQuery = (query, { climberSlugs = [] } = {}) => {
  if (!query || typeof query !== 'object') {
    return { q: '', seasons: [], difficulty: [], climbers: [] }
  }

  const rawQ = Array.isArray(query.q) ? query.q[0] : query.q
  const q = typeof rawQ === 'string' ? rawQ.slice(0, MAX_QUERY_LENGTH) : ''

  return {
    q,
    seasons: normalizeListQuery(query.season, VALID_SEASON_VALUES, { lowerCase: true }),
    difficulty: normalizeListQuery(query.difficulty, VALID_DIFFICULTY_LEVELS, { lowerCase: true }),
    climbers: normalizeListQuery(query.climbers, climberSlugs, { lowerCase: true }),
  }
}

export const serializeFilters = (filters = EMPTY_FILTERS) => {
  const query = {}
  const trimmedQ = typeof filters.q === 'string' ? filters.q.trim().slice(0, MAX_QUERY_LENGTH) : ''

  if (trimmedQ) query.q = trimmedQ
  if (Array.isArray(filters.seasons) && filters.seasons.length) {
    query.season = filters.seasons.join(',')
  }
  if (Array.isArray(filters.difficulty) && filters.difficulty.length) {
    query.difficulty = filters.difficulty.join(',')
  }
  if (Array.isArray(filters.climbers) && filters.climbers.length) {
    query.climbers = filters.climbers.join(',')
  }

  return query
}

export const matchesFilters = (mountain, filters = EMPTY_FILTERS, climberSlugs = []) => {
  const query = typeof filters.q === 'string' ? filters.q.trim().toLocaleLowerCase() : ''

  if (query) {
    const haystack = [
      mountain.name,
      mountain.japaneseName,
      mountain.region,
      mountain.episodes,
      mountain.summary,
    ]
      .join(' ')
      .toLocaleLowerCase()

    if (!haystack.includes(query)) return false
  }

  if (Array.isArray(filters.seasons) && filters.seasons.length) {
    const mountainSeasons = seasonsOf(mountain.episodes)
    if (!filters.seasons.some((season) => mountainSeasons.has(season))) return false
  }

  if (Array.isArray(filters.difficulty) && filters.difficulty.length) {
    const levels = difficultyLevels(mountain.difficulty)
    if (!filters.difficulty.some((level) => levels.includes(level))) return false
  }

  if (Array.isArray(filters.climbers) && filters.climbers.length) {
    const climberSet = climberSlugs instanceof Set ? climberSlugs : new Set(climberSlugs)
    if (!filters.climbers.every((slug) => climberSet.has(slug))) return false
  }

  return true
}
