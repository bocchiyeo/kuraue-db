// Validates every mountain and character profile without a browser.
//
// The site parses profiles at runtime, so `npm run build` succeeds even when a
// profile is broken, and the deployed page then fails to load. CI runs this
// script so a bad profile fails the check instead of reaching the live site.
//
// Usage: npm run validate

import { readdir, readFile } from 'node:fs/promises'
import { basename, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseCharacterProfile } from '../src/data/characters/parse.js'
import { findDuplicateJsonKeys, validateClimbs } from '../src/data/climbs/validate.js'
import { parseMountainProfile } from '../src/data/mountains/parse.js'

const root = fileURLToPath(new URL('..', import.meta.url))

const collections = [
  { label: 'mountain', dir: 'src/data/mountains', parse: parseMountainProfile },
  { label: 'character', dir: 'src/data/characters', parse: parseCharacterProfile },
]

const collectionSlugs = new Map()
const errors = []
let checked = 0
let profileParseFailed = false

for (const { label, dir, parse } of collections) {
  const files = (await readdir(join(root, dir))).filter((name) => name.endsWith('.md')).sort()
  const slugs = new Map()
  const orders = new Map()

  if (!files.length) {
    errors.push(`No ${label} profiles found in ${dir}`)
    continue
  }

  for (const name of files) {
    const path = relative(root, join(root, dir, name)).replaceAll('\\', '/')
    let profile

    try {
      profile = parse(await readFile(join(root, dir, name), 'utf8'), path)
    } catch (error) {
      profileParseFailed = true
      errors.push(error.message)
      continue
    }

    checked += 1

    if (profile.slug !== basename(name, '.md')) {
      errors.push(`${path}: slug "${profile.slug}" must match the file name`)
    }

    if (slugs.has(profile.slug)) {
      errors.push(
        `${path}: duplicate ${label} slug "${profile.slug}" (also in ${slugs.get(profile.slug)})`,
      )
    }

    if (orders.has(profile.order)) {
      errors.push(
        `${path}: duplicate ${label} order ${profile.order} (also in ${orders.get(profile.order)})`,
      )
    }

    slugs.set(profile.slug, path)
    orders.set(profile.order, path)
  }

  collectionSlugs.set(label, slugs)
}

let climbsRaw
let climbsData
let climbsParsed = false

try {
  climbsRaw = await readFile(join(root, 'src/data/climbs.json'), 'utf8')
  climbsData = JSON.parse(climbsRaw)
  climbsParsed = true
} catch (error) {
  errors.push(`src/data/climbs.json: failed to read or parse JSON (${error.message})`)
}

if (climbsParsed) {
  for (const key of findDuplicateJsonKeys(climbsRaw)) {
    errors.push(`src/data/climbs.json: duplicate mountain key "${key}"`)
  }

  if (!profileParseFailed) {
    errors.push(
      ...validateClimbs(
        climbsData,
        collectionSlugs.get('mountain')?.keys() || [],
        collectionSlugs.get('character')?.keys() || [],
      ),
    )
  }
}

if (errors.length) {
  console.error(`Content validation failed with ${errors.length} error(s):`)
  for (const error of errors) console.error(`  - ${error}`)
  process.exit(1)
}

console.log(
  `Content validation passed: ${checked} profiles and ${Object.keys(climbsData).length} climb mappings checked.`,
)
