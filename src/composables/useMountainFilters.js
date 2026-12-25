import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { onBeforeRouteLeave, useRoute, useRouter } from 'vue-router'
import {
  DIFFICULTY_OPTIONS,
  SEASON_OPTIONS,
  matchesFilters,
  parseFilterQuery,
  serializeFilters,
} from '../data/mountains/filters.js'

const SEARCH_DEBOUNCE_MS = 250
const MOUNTAINS_PATH = '/mountains'

const querySignature = (query) => {
  const entries = Object.entries(query || {})
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .sort(([a], [b]) => a.localeCompare(b))
  return JSON.stringify(entries)
}

export function useMountainFilters({ mountains, characters, getClimbersForMountain }) {
  const route = useRoute()
  const router = useRouter()

  const climberOptions = Object.freeze(
    characters.map((character) =>
      Object.freeze({
        value: character.slug,
        label: character.name,
        accent: character.accent,
        character,
      }),
    ),
  )

  const allowedClimberSlugs = climberOptions.map((option) => option.value)
  const seasonLabels = new Map(SEASON_OPTIONS.map((option) => [option.value, option.label]))
  const difficultyLabels = new Map(DIFFICULTY_OPTIONS.map((option) => [option.value, option.label]))
  const climberLabels = new Map(climberOptions.map((option) => [option.value, option.label]))

  const climberSlugsByMountain = new Map(
    mountains.map((mountain) => [
      mountain.slug,
      getClimbersForMountain(mountain.slug).map((character) => character.slug),
    ]),
  )

  const initial = parseFilterQuery(route.query, { climberSlugs: allowedClimberSlugs })
  const searchInput = ref(initial.q)
  const seasons = ref(initial.seasons)
  const difficulty = ref(initial.difficulty)
  const climbers = ref(initial.climbers)

  let searchTimer = null
  let lastRequestedQuerySig = querySignature(route.query)

  const clearSearchTimer = () => {
    if (searchTimer !== null) {
      clearTimeout(searchTimer)
      searchTimer = null
    }
  }

  const currentFilters = () => ({
    q: searchInput.value,
    seasons: seasons.value,
    difficulty: difficulty.value,
    climbers: climbers.value,
  })

  const syncUrlFromState = () => {
    clearSearchTimer()
    if (route.path !== MOUNTAINS_PATH) return

    const nextQuery = serializeFilters(currentFilters())
    const nextSig = querySignature(nextQuery)
    if (nextSig === lastRequestedQuerySig) return

    lastRequestedQuerySig = nextSig
    router.replace({ path: MOUNTAINS_PATH, query: nextQuery }).catch(() => {
      if (lastRequestedQuerySig === nextSig) {
        lastRequestedQuerySig = querySignature(route.query)
      }
    })
  }

  watch([seasons, difficulty, climbers], () => {
    syncUrlFromState()
  })

  watch(searchInput, () => {
    clearSearchTimer()
    const nextSig = querySignature(serializeFilters(currentFilters()))
    const parsedSig = querySignature(
      serializeFilters(parseFilterQuery(route.query, { climberSlugs: allowedClimberSlugs })),
    )
    if (nextSig === lastRequestedQuerySig || nextSig === parsedSig) return

    searchTimer = setTimeout(syncUrlFromState, SEARCH_DEBOUNCE_MS)
  })

  watch(
    () => route.query,
    (newQuery) => {
      if (route.path !== MOUNTAINS_PATH) return

      lastRequestedQuerySig = querySignature(newQuery)

      const parsed = parseFilterQuery(newQuery, { climberSlugs: allowedClimberSlugs })
      const currentSig = querySignature(serializeFilters(currentFilters()))
      const parsedSig = querySignature(serializeFilters(parsed))

      if (currentSig === parsedSig) return

      clearSearchTimer()
      searchInput.value = parsed.q
      seasons.value = parsed.seasons
      difficulty.value = parsed.difficulty
      climbers.value = parsed.climbers
    },
  )

  onBeforeRouteLeave(clearSearchTimer)
  onBeforeUnmount(clearSearchTimer)

  const filteredMountains = computed(() => {
    const filters = currentFilters()
    return mountains.filter((mountain) =>
      matchesFilters(mountain, filters, climberSlugsByMountain.get(mountain.slug) || []),
    )
  })

  const activeChips = computed(() => {
    const chips = []
    const trimmedQ = searchInput.value.trim()

    if (trimmedQ) {
      chips.push({
        key: 'q',
        group: 'q',
        label: `“${trimmedQ}”`,
        remove: () => {
          searchInput.value = ''
          syncUrlFromState()
        },
      })
    }

    for (const season of seasons.value) {
      chips.push({
        key: `season:${season}`,
        group: 'season',
        label: seasonLabels.get(season) || season,
        remove: () => {
          seasons.value = seasons.value.filter((item) => item !== season)
        },
      })
    }

    for (const level of difficulty.value) {
      chips.push({
        key: `difficulty:${level}`,
        group: 'difficulty',
        label: difficultyLabels.get(level) || level,
        remove: () => {
          difficulty.value = difficulty.value.filter((item) => item !== level)
        },
      })
    }

    for (const slug of climbers.value) {
      chips.push({
        key: `climber:${slug}`,
        group: 'climber',
        label: climberLabels.get(slug) || slug,
        remove: () => {
          climbers.value = climbers.value.filter((item) => item !== slug)
        },
      })
    }

    return chips
  })

  const hasActiveFilters = computed(() => activeChips.value.length > 0)

  const clearAll = () => {
    searchInput.value = ''
    seasons.value = []
    difficulty.value = []
    climbers.value = []
    syncUrlFromState()
  }

  return {
    searchInput,
    seasons,
    difficulty,
    climbers,
    seasonOptions: SEASON_OPTIONS,
    difficultyOptions: DIFFICULTY_OPTIONS,
    climberOptions,
    filteredMountains,
    activeChips,
    hasActiveFilters,
    clearAll,
  }
}
