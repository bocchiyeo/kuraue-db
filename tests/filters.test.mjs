import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import {
  DIFFICULTY_VALUES,
  EMPTY_FILTERS,
  difficultyLevels,
  matchesFilters,
  parseFilterQuery,
  seasonsOf,
  serializeFilters,
} from '../src/data/mountains/filters.js'
import { parseMountainProfile } from '../src/data/mountains/parse.js'

const root = fileURLToPath(new URL('..', import.meta.url))

const loadDataset = async () => {
  const mountainsDir = join(root, 'src/data/mountains')
  const files = (await readdir(mountainsDir)).filter((name) => name.endsWith('.md')).sort()
  const mountains = await Promise.all(
    files.map(async (name) =>
      parseMountainProfile(
        await readFile(join(mountainsDir, name), 'utf8'),
        `src/data/mountains/${name}`,
      ),
    ),
  )
  const climbs = JSON.parse(await readFile(join(root, 'src/data/climbs.json'), 'utf8'))
  return { mountains, climbs }
}

test('difficultyLevels handles all allowed difficulty strings', () => {
  assert.deepEqual(DIFFICULTY_VALUES, [
    'Easy',
    'Easy to moderate',
    'Moderate',
    'Moderate to strenuous',
    'Strenuous',
  ])
  assert.deepEqual(difficultyLevels('Easy'), ['easy'])
  assert.deepEqual(difficultyLevels('Easy to moderate'), ['easy', 'moderate'])
  assert.deepEqual(difficultyLevels('Moderate'), ['moderate'])
  assert.deepEqual(difficultyLevels('Moderate to strenuous'), ['moderate', 'strenuous'])
  assert.deepEqual(difficultyLevels('Strenuous'), ['strenuous'])
  assert.deepEqual(difficultyLevels('Unknown'), [])
})

test('seasonsOf parses multi-season episode strings accurately', () => {
  assert.deepEqual(
    [...seasonsOf('S1 Ep 3; S2 Ep 12; S3 Ep 2, Ep 13; S4 Ep 5, Ep 10')],
    ['s1', 's2', 's3', 's4'],
  )
  assert.deepEqual([...seasonsOf('S2 Ep 9–11; S4 Ep 11–12')], ['s2', 's4'])
  assert.deepEqual([...seasonsOf('S4 Ep 3')], ['s4'])
  assert.deepEqual([...seasonsOf('S5 Ep 1')], [])
})

test('matchesFilters applies ANY difficulty, including range endpoints', () => {
  const easy = {
    name: 'A',
    japaneseName: '',
    region: '',
    episodes: 'S1 Ep 1',
    summary: '',
    difficulty: 'Easy',
  }
  const range = {
    name: 'B',
    japaneseName: '',
    region: '',
    episodes: 'S2 Ep 1',
    summary: '',
    difficulty: 'Easy to moderate',
  }
  const strenuous = {
    name: 'C',
    japaneseName: '',
    region: '',
    episodes: 'S3 Ep 1',
    summary: '',
    difficulty: 'Strenuous',
  }

  assert.equal(matchesFilters(easy, { ...EMPTY_FILTERS, difficulty: ['easy'] }, []), true)
  assert.equal(matchesFilters(range, { ...EMPTY_FILTERS, difficulty: ['easy'] }, []), true)
  assert.equal(matchesFilters(range, { ...EMPTY_FILTERS, difficulty: ['moderate'] }, []), true)
  assert.equal(matchesFilters(strenuous, { ...EMPTY_FILTERS, difficulty: ['easy'] }, []), false)
  assert.equal(
    matchesFilters(strenuous, { ...EMPTY_FILTERS, difficulty: ['easy', 'strenuous'] }, []),
    true,
  )
})

test('matchesFilters applies ANY season, ALL climbers, AND across groups, and case-insensitive search', () => {
  const mountain = {
    name: 'Mt. Takao',
    japaneseName: '高尾山',
    region: 'Hachioji, Tokyo',
    episodes: 'S1 Ep 8–10; S4 Ep 7',
    summary: "Aoi's first proper hike with Hinata.",
    difficulty: 'Easy',
  }
  const climbers = ['aoi-yukimura', 'hinata-kuraue', 'kokona-aoba']

  assert.equal(matchesFilters(mountain, EMPTY_FILTERS, climbers), true)
  assert.equal(matchesFilters(mountain, { ...EMPTY_FILTERS, q: 'TAKAO' }, climbers), true)
  assert.equal(matchesFilters(mountain, { ...EMPTY_FILTERS, q: 'hachioji' }, climbers), true)
  assert.equal(
    matchesFilters(mountain, { ...EMPTY_FILTERS, seasons: ['s2', 's4'] }, climbers),
    true,
  )
  assert.equal(
    matchesFilters(mountain, { ...EMPTY_FILTERS, seasons: ['s2', 's3'] }, climbers),
    false,
  )
  assert.equal(
    matchesFilters(
      mountain,
      { ...EMPTY_FILTERS, climbers: ['aoi-yukimura', 'kokona-aoba'] },
      climbers,
    ),
    true,
  )
  assert.equal(
    matchesFilters(
      mountain,
      { ...EMPTY_FILTERS, climbers: ['aoi-yukimura', 'honoka-kurosaki'] },
      climbers,
    ),
    false,
  )
  assert.equal(
    matchesFilters(
      mountain,
      { q: 'takao', seasons: ['s1'], difficulty: ['easy'], climbers: ['aoi-yukimura'] },
      climbers,
    ),
    true,
  )
  assert.equal(
    matchesFilters(
      mountain,
      { q: 'takao', seasons: ['s1'], difficulty: ['strenuous'], climbers: ['aoi-yukimura'] },
      climbers,
    ),
    false,
  )
})

test('parseFilterQuery normalizes arrays, ignores junk, deduplicates, orders canonically, and caps q', () => {
  const climberSlugs = [
    'aoi-yukimura',
    'hinata-kuraue',
    'kaede-saito',
    'kokona-aoba',
    'honoka-kurosaki',
  ]
  const parsed = parseFilterQuery(
    {
      q: `  ${'a'.repeat(120)}`,
      season: ['S4,bogus', 's1,s4'],
      difficulty: 'STRENUOUS,easy,invalid,Easy',
      climbers: ['honoka-kurosaki', 'unknown', 'AOI-YUKIMURA,honoka-kurosaki'],
    },
    { climberSlugs },
  )

  assert.equal(parsed.q.length, 100)
  assert.equal(parsed.q.startsWith('  a'), true)
  assert.deepEqual(parsed.seasons, ['s1', 's4'])
  assert.deepEqual(parsed.difficulty, ['easy', 'strenuous'])
  assert.deepEqual(parsed.climbers, ['aoi-yukimura', 'honoka-kurosaki'])
})

test('serializeFilters omits empty keys and round-trips through parseFilterQuery', () => {
  const climberSlugs = ['aoi-yukimura', 'hinata-kuraue', 'honoka-kurosaki']
  assert.deepEqual(serializeFilters({ q: '   ', seasons: [], difficulty: [], climbers: [] }), {})

  const filters = {
    q: '  fuji  ',
    seasons: ['s2', 's4'],
    difficulty: ['strenuous'],
    climbers: ['aoi-yukimura', 'honoka-kurosaki'],
  }
  const serialized = serializeFilters(filters)
  assert.deepEqual(serialized, {
    q: 'fuji',
    season: 's2,s4',
    difficulty: 'strenuous',
    climbers: 'aoi-yukimura,honoka-kurosaki',
  })

  assert.deepEqual(parseFilterQuery(serialized, { climberSlugs }), {
    q: 'fuji',
    seasons: ['s2', 's4'],
    difficulty: ['strenuous'],
    climbers: ['aoi-yukimura', 'honoka-kurosaki'],
  })
})

test('matchesFilters produces expected counts against actual mountain and climb data', async () => {
  const { mountains, climbs } = await loadDataset()
  const EASY_LABELS = new Set(['Easy', 'Easy to moderate'])
  const STRENUOUS_LABELS = new Set(['Moderate to strenuous', 'Strenuous'])

  const strenuousCount = mountains.filter((m) =>
    matchesFilters(m, { ...EMPTY_FILTERS, difficulty: ['strenuous'] }, climbs[m.slug]),
  ).length
  const expectedStrenuous = mountains.filter((m) => STRENUOUS_LABELS.has(m.difficulty)).length
  assert.equal(strenuousCount, expectedStrenuous)

  const easyCount = mountains.filter((m) =>
    matchesFilters(m, { ...EMPTY_FILTERS, difficulty: ['easy'] }, climbs[m.slug]),
  ).length
  const expectedEasy = mountains.filter((m) => EASY_LABELS.has(m.difficulty)).length
  assert.equal(easyCount, expectedEasy)

  const aoiAndHonokaCount = mountains.filter((m) =>
    matchesFilters(
      m,
      { ...EMPTY_FILTERS, climbers: ['aoi-yukimura', 'honoka-kurosaki'] },
      climbs[m.slug],
    ),
  ).length
  const expectedAoiAndHonoka = mountains.filter(
    (m) => climbs[m.slug].includes('aoi-yukimura') && climbs[m.slug].includes('honoka-kurosaki'),
  ).length
  assert.equal(aoiAndHonokaCount, expectedAoiAndHonoka)

  const s4Count = mountains.filter((m) =>
    matchesFilters(m, { ...EMPTY_FILTERS, seasons: ['s4'] }, climbs[m.slug]),
  ).length
  const expectedS4 = mountains.filter((m) =>
    m.episodes.split(';').some((part) => part.trim().startsWith('S4')),
  ).length
  assert.equal(s4Count, expectedS4)
})

test('parseMountainProfile rejects invalid difficulty values and accepts allowed ones', () => {
  const makeProfile = (difficulty) => `---
order: 99
slug: "test-peak"
name: "Test Peak"
japaneseName: "テスト山"
region: "Tokyo"
elevation: "500 m"
difficulty: ${JSON.stringify(difficulty)}
bestSeason: "Year-round"
episodes: "S1 Ep 1"
summary: "Summary."
image: "https://example.com/peak.jpg"
---

# Test Peak (テスト山)
`

  for (const allowed of DIFFICULTY_VALUES) {
    const parsed = parseMountainProfile(makeProfile(allowed), 'src/data/mountains/test-peak.md')
    assert.equal(parsed.difficulty, allowed)
  }

  assert.throws(
    () => parseMountainProfile(makeProfile('Hard'), 'src/data/mountains/test-peak.md'),
    /Invalid difficulty "Hard"/,
  )
})
