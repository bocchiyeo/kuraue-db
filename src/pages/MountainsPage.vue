<template>
  <q-page class="mountains-page">
    <div class="page-content">
      <section id="mountain-archive" class="archive-section">
        <div class="section-heading">
          <div>
            <p class="eyebrow dark">Yama no Susume · {{ mountains.length }} profiles</p>
            <h1>Mountain archive</h1>
          </div>
          <p class="result-count" aria-live="polite">
            <strong>{{ filteredMountains.length }}</strong>
            {{ filteredMountains.length === 1 ? 'mountain' : 'mountains' }}
          </p>
        </div>

        <div class="filter-bar">
          <label class="search-field">
            <q-icon name="search" size="20px" aria-hidden="true" />
            <span class="sr-only">Search mountains</span>
            <input
              v-model="searchInput"
              type="search"
              :maxlength="MAX_QUERY_LENGTH"
              placeholder="Search peaks, places, episodes..."
            />
          </label>
          <div class="filter-selects">
            <FilterSelect
              v-model="seasons"
              :options="seasonOptions"
              label="Anime season"
              all-label="All seasons"
              icon="live_tv"
            />
            <FilterSelect
              v-model="difficulty"
              :options="difficultyOptions"
              label="Difficulty"
              all-label="All difficulties"
              icon="terrain"
            />
            <FilterSelect
              v-model="climbers"
              :options="climberOptions"
              label="Climbed together by"
              all-label="Climbed by"
              multi-suffix="together"
              menu-hint="Climbed together (match all)"
              icon="group"
            />
          </div>
          <Transition name="chips">
            <div
              v-if="hasActiveFilters"
              class="active-filters"
              role="group"
              aria-label="Active filters"
            >
              <button
                v-for="chip in otherChips"
                :key="chip.key"
                type="button"
                class="filter-chip"
                :aria-label="`Remove filter: ${chip.label}`"
                @click="chip.remove"
              >
                <span>{{ chip.label }}</span>
                <q-icon name="close" size="16px" aria-hidden="true" />
              </button>
              <span
                v-if="climberChips.length"
                class="climber-chip-group"
                :role="climberChips.length > 1 ? 'group' : undefined"
                :aria-label="climberChips.length > 1 ? 'Climbed together (match all)' : undefined"
              >
                <span
                  v-for="(chip, index) in climberChips"
                  :key="chip.key"
                  class="climber-chip-item"
                >
                  <span v-if="index > 0" class="filter-chip-joiner" aria-hidden="true">+</span>
                  <button
                    type="button"
                    class="filter-chip"
                    :aria-label="`Remove filter: ${chip.label}`"
                    @click="chip.remove"
                  >
                    <span>{{ chip.label }}</span>
                    <q-icon name="close" size="16px" aria-hidden="true" />
                  </button>
                </span>
              </span>
              <button type="button" class="clear-filters-btn" @click="clearAll">Clear all</button>
            </div>
          </Transition>
        </div>

        <TransitionGroup
          tag="div"
          class="mountains-grid"
          name="card"
          appear
          appear-from-class="card-appear-from"
          appear-active-class="card-appear-active"
          appear-to-class="card-appear-to"
        >
          <MountainCard
            v-for="(mountain, index) in filteredMountains"
            :key="mountain.slug"
            :mountain="mountain"
            :link-to="`/mountains/${mountain.slug}`"
            :style="{ '--i': index }"
          />
        </TransitionGroup>
        <Transition name="empty">
          <div v-if="!filteredMountains.length" class="empty-state">
            <q-icon name="landscape" size="36px" aria-hidden="true" />
            <h3>No peaks found</h3>
            <p>Try another name, place, episode, season, difficulty or climber.</p>
            <button type="button" @click="clearAll">Clear filters</button>
          </div>
        </Transition>
      </section>
    </div>
  </q-page>
</template>

<script setup>
import { computed } from 'vue'
import FilterSelect from '../components/FilterSelect.vue'
import MountainCard from '../components/MountainCard.vue'
import { useMountainFilters } from '../composables/useMountainFilters'
import characters from '../data/characters'
import { getClimbersForMountain } from '../data/climbs/index.js'
import mountains from '../data/mountains'
import { MAX_QUERY_LENGTH } from '../data/mountains/filters.js'

const {
  searchInput,
  seasons,
  difficulty,
  climbers,
  seasonOptions,
  difficultyOptions,
  climberOptions,
  filteredMountains,
  activeChips,
  hasActiveFilters,
  clearAll,
} = useMountainFilters({
  mountains,
  characters,
  getClimbersForMountain,
})

const otherChips = computed(() => activeChips.value.filter((chip) => chip.group !== 'climber'))
const climberChips = computed(() => activeChips.value.filter((chip) => chip.group === 'climber'))
</script>

<style scoped>
.mountains-page {
  min-height: calc(100vh - 72px);
  background: var(--bg-page);
  color: var(--text-body);
}

.eyebrow {
  margin: 0 0 18px;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.17em;
  text-transform: uppercase;
}

.page-content {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 32px;
}

.eyebrow.dark {
  margin-bottom: 12px;
  color: var(--text-eyebrow);
}

.archive-section {
  padding: 40px 0 76px;
  scroll-margin-top: 32px;
}

.section-heading {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 25px;
}

.section-heading h1 {
  margin: 0;
  color: var(--text-heading);
  font-size: clamp(2rem, 4vw, 3rem);
  line-height: 1.13;
  letter-spacing: -0.045em;
}

.result-count {
  margin: 0 0 5px;
  color: var(--text-muted);
  font-size: 0.86rem;
}

.result-count strong {
  color: var(--text-accent);
}

.filter-bar {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 25px;
}

.search-field {
  display: flex;
  align-items: center;
  min-height: 50px;
  gap: 11px;
  padding: 0 14px;
  border: 1px solid var(--border-default);
  border-radius: 14px;
  background: var(--bg-surface-input);
  color: var(--text-muted);
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease;
}

.search-field:hover {
  border-color: var(--border-strong);
}

.search-field:focus-within {
  border-color: var(--focus-ring);
  box-shadow: 0 0 0 3px var(--focus-glow);
}

.search-field input {
  width: 100%;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--text-heading);
  font: inherit;
}

.search-field input::placeholder {
  color: var(--text-muted);
}

.filter-selects {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.active-filters {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding-top: 2px;
}

.climber-chip-group {
  display: inline-flex;
  max-width: 100%;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.climber-chip-item {
  display: inline-flex;
  max-width: 100%;
  min-width: 0;
  align-items: center;
  gap: 8px;
}

.filter-chip-joiner {
  flex: 0 0 auto;
  color: var(--text-muted);
  font-size: 0.9rem;
  font-weight: 700;
  line-height: 1;
  user-select: none;
}

.filter-chip {
  display: inline-flex;
  max-width: 100%;
  min-width: 0;
  min-height: 36px;
  align-items: center;
  gap: 6px;
  padding: 0 12px 0 14px;
  border: 1px solid var(--border-strong);
  border-radius: 999px;
  background: transparent;
  color: var(--text-accent);
  font: inherit;
  font-size: 0.86rem;
  font-weight: 600;
  line-height: 1.2;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.filter-chip span {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.filter-chip .q-icon {
  flex: 0 0 auto;
}

.filter-chip:hover {
  background: var(--bg-surface-hover);
}

.filter-chip:focus-visible {
  outline: 3px solid var(--focus-ring);
  outline-offset: 2px;
}

.clear-filters-btn {
  min-height: 36px;
  padding: 0 10px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--text-secondary);
  font: inherit;
  font-size: 0.86rem;
  font-weight: 600;
  cursor: pointer;
  transition:
    color 0.2s ease,
    background-color 0.2s ease;
}

.clear-filters-btn:hover {
  background: var(--bg-surface-hover);
  color: var(--text-heading);
}

.clear-filters-btn:focus-visible {
  outline: 3px solid var(--focus-ring);
  outline-offset: 2px;
}

.mountains-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 22px;
}

.empty-state {
  display: flex;
  min-height: 300px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border: 1px dashed var(--border-dashed);
  border-radius: 24px;
  color: var(--text-secondary);
  text-align: center;
}

.empty-state h3 {
  margin: 12px 0 4px;
  color: var(--text-heading);
  font-size: 1.25rem;
}

.empty-state p {
  margin: 0;
  font-size: 0.9rem;
}

.empty-state button {
  margin-top: 18px;
  padding: 9px 15px;
  border: 1px solid var(--border-strong);
  border-radius: 999px;
  background: transparent;
  color: var(--text-accent);
  font: inherit;
  cursor: pointer;
}

.empty-state button:hover,
.empty-state button:focus-visible {
  background: var(--bg-surface-hover);
}

.empty-state button:focus-visible {
  outline: 3px solid var(--focus-ring);
  outline-offset: 3px;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

@media (max-width: 1000px) {
  .mountains-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

/* iOS Safari zooms into form fields under 16px on focus (portrait & landscape) */
@media (max-width: 960px), (hover: none) and (pointer: coarse) {
  .search-field input {
    font-size: 16px;
  }
}

@media (max-width: 720px) {
  .filter-selects {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .page-content {
    padding: 0 20px;
  }

  .archive-section {
    padding: 32px 0 56px;
  }

  .section-heading {
    align-items: flex-start;
  }

  .result-count {
    padding-top: 20px;
    white-space: nowrap;
  }

  .search-field {
    min-height: 48px;
  }

  .mountains-grid {
    grid-template-columns: 1fr;
    gap: 18px;
  }
}

/* Filtering: newcomers fade in, removed cards drop out instantly and the rest
   glide to their new slots (FLIP via the -move class). */
.card-appear-active {
  animation: reveal-up 0.6s var(--ease-out-soft) both;
  animation-delay: calc(min(var(--i, 0), 8) * var(--reveal-step) + 120ms);
}

.card-enter-active {
  transition:
    opacity 0.3s ease,
    transform 0.4s var(--ease-out-soft);
}

.card-enter-from {
  opacity: 0;
  transform: scale(0.96);
}

.card-move {
  transition: transform 0.45s var(--ease-out-soft);
}

.empty-enter-active {
  transition:
    opacity 0.3s ease,
    transform 0.4s var(--ease-out-soft);
}

.empty-enter-from {
  opacity: 0;
  transform: translateY(8px);
}

.chips-enter-active,
.chips-leave-active {
  transition: opacity 0.2s ease;
}

.chips-enter-from,
.chips-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .search-field,
  .filter-chip,
  .clear-filters-btn,
  .chips-enter-active,
  .chips-leave-active {
    transition: none;
  }
}
</style>
