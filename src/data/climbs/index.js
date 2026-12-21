import climbsData from '../climbs.json'
import characters from '../characters'
import mountains from '../mountains'
import { buildClimbIndexes } from './validate.js'

const { climbersByMountainSlug, mountainsByCharacterSlug } = buildClimbIndexes(
  climbsData,
  mountains,
  characters,
)

const EMPTY_LIST = Object.freeze([])

export const getClimbersForMountain = (mountainSlug) =>
  climbersByMountainSlug.get(mountainSlug) || EMPTY_LIST

export const getMountainsForCharacter = (characterSlug) =>
  mountainsByCharacterSlug.get(characterSlug) || EMPTY_LIST
