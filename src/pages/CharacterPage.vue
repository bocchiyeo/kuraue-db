<template>
  <q-page class="character-page">
    <div v-if="!character" class="not-found">
      <div class="not-found-card">
        <p class="eyebrow">Climber not found</p>
        <h1>This climber isn't in the journal yet.</h1>
        <p>Head back to the characters page to meet the rest of the group.</p>
        <ActionButton label="Meet the climbers" to="/characters" />
      </div>
    </div>

    <div v-else class="profile" :style="{ '--accent': character.accent }">
      <router-link class="back-link reveal" style="--i: 0" to="/characters">
        <q-icon name="west" size="18px" aria-hidden="true" />
        All characters
      </router-link>

      <div class="profile-layout">
        <header class="profile-header">
          <p class="role reveal" style="--i: 1">{{ character.role }}</p>
          <h1 class="reveal" style="--i: 2">{{ character.name }}</h1>
          <p class="japanese-name reveal" style="--i: 3" lang="ja">
            {{ character.japaneseName }}
          </p>
        </header>

        <div class="portrait-panel reveal" style="--i: 1">
          <CharacterPortrait
            :character="character"
            :alt="`${character.name}, official character art`"
            loading="eager"
          />
        </div>

        <div class="profile-body">
          <div class="intro reveal" style="--i: 4" v-html="introHtml" />
        </div>
      </div>

      <section
        v-if="climbedMountains.length"
        class="climbed-section reveal"
        style="--i: 5"
        aria-labelledby="climbed-mountains-heading"
      >
        <div class="climbed-header">
          <div>
            <p class="eyebrow climbed-eyebrow">Climbing log</p>
            <h2 id="climbed-mountains-heading">Mountains climbed</h2>
          </div>
          <p class="climbed-count">
            {{ climbedMountains.length }} of {{ mountains.length }}
            {{ mountains.length === 1 ? 'peak' : 'peaks' }}
          </p>
        </div>

        <div ref="gridWrapEl" class="climbed-grid-wrap" :class="{ 'is-collapsing': isCollapsing }">
          <ul id="climbed-mountains-list" ref="gridEl" class="climbed-grid">
            <li
              v-for="(mountain, itemIndex) in visibleMountains"
              :key="mountain.slug"
              class="climbed-item"
              :class="{ 'is-extra': itemIndex >= INITIAL_MOUNTAIN_LIMIT }"
              :style="
                itemIndex >= INITIAL_MOUNTAIN_LIMIT
                  ? { '--extra-i': itemIndex - INITIAL_MOUNTAIN_LIMIT }
                  : undefined
              "
            >
              <CompactMountainCard :mountain="mountain" />
            </li>
          </ul>
        </div>

        <div v-if="hasMoreMountains" class="climbed-toggle-wrap">
          <button
            type="button"
            class="climbed-toggle"
            :aria-expanded="isExpanded"
            aria-controls="climbed-mountains-list"
            @click="toggleMountains"
          >
            <span v-if="isExpanded">Show fewer</span>
            <span v-else>
              Show {{ hiddenMountainCount }} more
              {{ hiddenMountainCount === 1 ? 'peak' : 'peaks' }}
            </span>
            <q-icon
              name="expand_more"
              size="18px"
              class="toggle-icon"
              :class="{ 'is-expanded': isExpanded }"
              aria-hidden="true"
            />
          </button>
        </div>
      </section>

      <footer class="profile-footer">
        <nav
          v-if="previous || next"
          class="sibling-nav reveal"
          style="--i: 6"
          aria-label="Other characters"
        >
          <router-link
            v-if="previous"
            class="sibling-link previous"
            :to="`/characters/${previous.slug}`"
            :style="{ '--sibling-accent': previous.accent }"
          >
            <q-icon name="west" size="18px" aria-hidden="true" />
            <span class="sibling-text">
              <span class="sibling-label">Previous</span>
              <span class="sibling-name">{{ previous.name }}</span>
            </span>
          </router-link>
          <router-link
            v-if="next"
            class="sibling-link next"
            :to="`/characters/${next.slug}`"
            :style="{ '--sibling-accent': next.accent }"
          >
            <span class="sibling-text">
              <span class="sibling-label">Next</span>
              <span class="sibling-name">{{ next.name }}</span>
            </span>
            <q-icon name="east" size="18px" aria-hidden="true" />
          </router-link>
        </nav>

        <CharacterArtCredit class="art-credit reveal" style="--i: 7" />
      </footer>
    </div>
  </q-page>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import ActionButton from '../components/ActionButton.vue'
import CharacterArtCredit from '../components/CharacterArtCredit.vue'
import CharacterPortrait from '../components/CharacterPortrait.vue'
import CompactMountainCard from '../components/CompactMountainCard.vue'
import characters from '../data/characters'
import { getMountainsForCharacter } from '../data/climbs/index.js'
import mountains from '../data/mountains'
import { renderMarkdown } from '../utils/markdown'

const route = useRoute()

// characters is already sorted by `order`, so neighbours in the array are the
// previous and next climbers.
const index = computed(() => characters.findIndex((entry) => entry.slug === route.params.slug))
const character = computed(() => characters[index.value] || null)
const previous = computed(() => (index.value > 0 ? characters[index.value - 1] : null))
const next = computed(() =>
  index.value >= 0 && index.value < characters.length - 1 ? characters[index.value + 1] : null,
)
const climbedMountains = computed(() =>
  character.value ? getMountainsForCharacter(character.value.slug) : [],
)

const INITIAL_MOUNTAIN_LIMIT = 6
const EXPAND_DURATION_MS = 420
const COLLAPSE_DURATION_MS = 340

const gridWrapEl = ref(null)
const gridEl = ref(null)
const isExpanded = ref(false)
const renderAllMountains = ref(false)
const isCollapsing = ref(false)

let transitionToken = 0
let cleanupActiveTransition = null

function clearActiveTransition() {
  if (cleanupActiveTransition) {
    cleanupActiveTransition()
    cleanupActiveTransition = null
  }
}

function resetExpansion() {
  transitionToken += 1
  clearActiveTransition()
  isExpanded.value = false
  renderAllMountains.value = false
  isCollapsing.value = false
  if (gridWrapEl.value) {
    gridWrapEl.value.style.height = ''
    gridWrapEl.value.style.overflow = ''
  }
}

watch(() => route.params.slug, resetExpansion)
onBeforeUnmount(() => {
  transitionToken += 1
  clearActiveTransition()
})

const hasMoreMountains = computed(() => climbedMountains.value.length > INITIAL_MOUNTAIN_LIMIT)
const hiddenMountainCount = computed(() =>
  Math.max(0, climbedMountains.value.length - INITIAL_MOUNTAIN_LIMIT),
)
const visibleMountains = computed(() =>
  renderAllMountains.value
    ? climbedMountains.value
    : climbedMountains.value.slice(0, INITIAL_MOUNTAIN_LIMIT),
)

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

function animateWrapHeight(wrap, fromHeight, toHeight, durationMs, token, onComplete) {
  wrap.style.overflow = 'hidden'
  wrap.style.height = `${fromHeight}px`
  // Force layout so the browser commits the starting height before transitioning.
  void wrap.offsetHeight
  wrap.style.height = `${toHeight}px`

  let finished = false
  const finish = () => {
    if (finished) return
    finished = true
    cleanupActiveTransition = null
    wrap.removeEventListener('transitionend', handleEnd)
    clearTimeout(fallbackTimer)
    if (token !== transitionToken) return
    wrap.style.height = ''
    wrap.style.overflow = ''
    onComplete?.()
  }

  const handleEnd = (event) => {
    if (event.target === wrap && event.propertyName === 'height') {
      finish()
    }
  }

  wrap.addEventListener('transitionend', handleEnd)
  const fallbackTimer = setTimeout(finish, durationMs + 120)

  cleanupActiveTransition = () => {
    finished = true
    wrap.removeEventListener('transitionend', handleEnd)
    clearTimeout(fallbackTimer)
  }
}

async function toggleMountains() {
  transitionToken += 1
  const token = transitionToken
  clearActiveTransition()

  const wrap = gridWrapEl.value
  const grid = gridEl.value
  const nextExpanded = !isExpanded.value

  if (!wrap || !grid || prefersReducedMotion()) {
    isExpanded.value = nextExpanded
    renderAllMountains.value = nextExpanded
    isCollapsing.value = false
    if (wrap) {
      wrap.style.height = ''
      wrap.style.overflow = ''
    }
    return
  }

  const startHeight = wrap.getBoundingClientRect().height

  if (nextExpanded) {
    isCollapsing.value = false
    isExpanded.value = true
    renderAllMountains.value = true
    wrap.style.overflow = 'hidden'
    wrap.style.height = `${startHeight}px`

    await nextTick()
    if (token !== transitionToken || !gridWrapEl.value) return

    // Measure grid height + wrap padding directly: WebKit omits padding-bottom from
    // scrollHeight on overflowing containers, and animated child translateY offsets
    // would otherwise skew scrollHeight.
    const wrapStyle = getComputedStyle(wrap)
    const paddingTop = parseFloat(wrapStyle.paddingTop) || 0
    const paddingBottom = parseFloat(wrapStyle.paddingBottom) || 0
    const endHeight = grid.getBoundingClientRect().height + paddingTop + paddingBottom
    animateWrapHeight(wrap, startHeight, endHeight, EXPAND_DURATION_MS, token)
  } else {
    const visibleItems = Array.from(grid.children).slice(0, INITIAL_MOUNTAIN_LIMIT)
    if (!visibleItems.length) {
      resetExpansion()
      return
    }

    const wrapRect = wrap.getBoundingClientRect()
    const paddingBottom = parseFloat(getComputedStyle(wrap).paddingBottom) || 0
    const maxBottom = Math.max(...visibleItems.map((el) => el.getBoundingClientRect().bottom))
    const endHeight = Math.max(0, maxBottom - wrapRect.top + paddingBottom)

    isExpanded.value = false
    isCollapsing.value = true

    animateWrapHeight(wrap, startHeight, endHeight, COLLAPSE_DURATION_MS, token, () => {
      renderAllMountains.value = false
      isCollapsing.value = false
    })
  }
}

// Intros sit under the page's h1, so Markdown headings are dropped to keep the outline intact.
const introHtml = computed(() =>
  renderMarkdown(character.value?.content || '', {
    keepLine: (line) => !/^#{1,6}\s/.test(line),
  }),
)
</script>

<style scoped>
.character-page {
  min-height: calc(100vh - 72px);
  background: var(--bg-page);
  color: var(--text-body);
}

.eyebrow {
  margin: 0 0 14px;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.17em;
  text-transform: uppercase;
}

.profile {
  max-width: 1120px;
  margin: 0 auto;
  padding: 32px 32px 76px;
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  margin-bottom: 26px;
  color: var(--text-accent);
  font-size: 0.84rem;
  font-weight: 700;
  text-decoration: none;
}

.back-link:hover {
  color: var(--text-heading);
}

.back-link:focus-visible,
.sibling-link:focus-visible {
  outline: 3px solid var(--focus-ring);
  outline-offset: 4px;
  border-radius: 8px;
}

/* Portrait on the left, copy on the right; on phones the name comes first,
   then the portrait, then the introduction. */
.profile-layout {
  display: grid;
  grid-template-areas:
    'portrait header'
    'portrait body';
  grid-template-columns: minmax(0, 400px) minmax(0, 1fr);
  grid-template-rows: auto 1fr;
  column-gap: clamp(32px, 5vw, 64px);
  align-items: start;
}

.profile-header {
  grid-area: header;
  padding-top: 18px;
}

.portrait-panel {
  grid-area: portrait;
  display: flex;
  min-height: calc(min(68vh, 600px) + 72px);
  align-items: center;
  justify-content: center;
  overflow: hidden;
  padding: 36px 24px;
  border: 1px solid var(--border-subtle);
  border-radius: 26px;
  background: linear-gradient(180deg, var(--bg-portrait-start) 0%, var(--bg-portrait-end) 100%);
  box-shadow: var(--shadow-md);
}

.portrait-panel > .portrait-image {
  width: auto;
  max-width: 100%;
  height: min(68vh, 600px);
  object-fit: contain;
  object-position: center;
}

.portrait-panel > .portrait-fallback {
  width: min(55%, 180px);
  font-size: 3rem;
}

.profile-body {
  grid-area: body;
  min-width: 0;
}

.role {
  margin: 0 0 10px;
  color: var(--text-eyebrow);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.17em;
  text-transform: uppercase;
}

.profile-header h1 {
  margin: 0;
  color: var(--text-heading);
  font-size: clamp(2.4rem, 5vw, 4rem);
  font-weight: 750;
  letter-spacing: -0.05em;
  line-height: 1.02;
}

/* Short accent rule under the name */
.profile-header h1::after {
  display: block;
  width: 56px;
  height: 4px;
  margin-top: 20px;
  border-radius: 2px;
  background: var(--accent);
  content: '';
}

.japanese-name {
  margin: 14px 0 0;
  color: var(--text-muted);
  font-size: 1.05rem;
}

.intro {
  max-width: 620px;
  padding: 26px 0 4px;
  color: var(--text-body);
  font-size: 1rem;
  line-height: 1.85;
}

.intro :deep(p) {
  margin: 0 0 1rem;
}

.intro :deep(a) {
  color: var(--text-link);
  text-underline-offset: 3px;
}

.intro :deep(a:hover) {
  color: var(--text-link-hover);
}

.intro :deep(a:focus-visible) {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
  border-radius: 3px;
}

.climbed-section {
  margin-top: 48px;
  padding-top: 36px;
  border-top: 1px solid var(--border-subtle);
}

.climbed-header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px 24px;
  margin-bottom: 22px;
}

.climbed-eyebrow {
  margin-bottom: 8px;
  color: var(--text-eyebrow);
}

.climbed-header h2 {
  margin: 0;
  color: var(--text-heading);
  font-size: clamp(1.5rem, 3vw, 2.1rem);
  font-weight: 750;
  letter-spacing: -0.04em;
  line-height: 1.1;
}

.climbed-count {
  margin: 0;
  color: var(--text-secondary);
  font-size: 0.85rem;
  font-weight: 650;
}

/* Slight padding + negative margin keeps card shadows unclipped while height animates */
.climbed-grid-wrap {
  margin: -10px -8px -14px;
  padding: 10px 8px 14px;
  transition: height 0.42s var(--ease-out-soft);
}

.climbed-grid-wrap.is-collapsing {
  transition-duration: 0.34s;
}

@keyframes climbed-card-in {
  from {
    opacity: 0;
    transform: translateY(12px);
  }

  to {
    opacity: 1;
    transform: none;
  }
}

.climbed-item.is-extra {
  /* backwards (not both): release transform once done so card hover lifts still work */
  animation: climbed-card-in 0.36s var(--ease-out-soft) backwards;
  animation-delay: calc(min(var(--extra-i, 0), 8) * 32ms);
}

.climbed-grid-wrap.is-collapsing .climbed-item.is-extra {
  animation: none;
  opacity: 0;
  transform: translateY(-4px);
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}

.climbed-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.climbed-grid > li {
  min-width: 0;
}

.climbed-toggle-wrap {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

.climbed-toggle {
  display: inline-flex;
  min-height: 44px;
  align-items: center;
  gap: 6px;
  padding: 10px 20px;
  border: 1px solid var(--border-strong);
  border-radius: 999px;
  background: var(--bg-surface);
  color: var(--text-accent);
  cursor: pointer;
  font-family: inherit;
  font-size: 0.85rem;
  font-weight: 700;
  line-height: inherit;
  transition:
    background 0.2s ease,
    border-color 0.2s ease,
    color 0.2s ease,
    transform 0.2s ease;
}

.climbed-toggle:hover,
.climbed-toggle:focus-visible {
  transform: translateY(-2px);
  border-color: var(--text-accent);
  background: var(--text-accent);
  color: var(--text-on-accent);
}

.climbed-toggle:focus-visible {
  outline: 3px solid var(--focus-ring);
  outline-offset: 3px;
}

.toggle-icon {
  transition: transform 0.28s var(--ease-out-soft);
}

.toggle-icon.is-expanded {
  transform: rotate(180deg);
}

.profile-footer {
  margin-top: 40px;
  padding-top: 26px;
  border-top: 1px solid var(--border-subtle);
}

.sibling-nav {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.sibling-link {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  padding: 14px 16px;
  border: 1px solid var(--border-subtle);
  border-left: 4px solid var(--sibling-accent);
  border-radius: 14px;
  background: var(--bg-surface);
  box-shadow: var(--shadow-sm);
  color: var(--text-accent);
  text-decoration: none;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}

.sibling-link:hover,
.sibling-link:focus-visible {
  transform: translateY(-2px);
  box-shadow: var(--shadow-lg);
}

.sibling-link.next {
  grid-column: 2;
  justify-content: flex-end;
  border-right: 4px solid var(--sibling-accent);
  border-left-width: 1px;
  border-left-color: var(--border-subtle);
  text-align: right;
}

.sibling-text {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 2px;
}

.sibling-label {
  color: var(--text-secondary);
  font-size: 0.64rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.sibling-name {
  color: var(--text-heading);
  font-size: 0.95rem;
  font-weight: 700;
  line-height: 1.3;
  overflow-wrap: break-word;
}

.art-credit {
  max-width: 720px;
  margin: 26px 0 0;
}

.not-found {
  display: flex;
  min-height: 60vh;
  align-items: center;
  justify-content: center;
  padding: 48px 20px;
}

.not-found-card {
  max-width: 580px;
  padding: clamp(28px, 5vw, 52px);
  border: 1px solid var(--border-subtle);
  border-radius: 24px;
  background: var(--bg-surface);
  box-shadow: var(--shadow-md);
  text-align: center;
}

.not-found-card .eyebrow {
  color: var(--text-eyebrow);
}

.not-found-card h1 {
  margin: 0;
  color: var(--text-heading);
  font-size: clamp(2rem, 5vw, 3rem);
  line-height: 1.1;
}

.not-found-card p:not(.eyebrow) {
  margin: 14px 0 24px;
  color: var(--text-muted);
}

/* Accent tints. Kept in @supports so the minifier can't merge away the plain
   fallbacks above, which older Safari (no color-mix) relies on. */
@supports (color: color-mix(in srgb, red, red)) {
  .role,
  .climbed-eyebrow {
    /* 40% accent against the theme anchor keeps every character's role and eyebrow comfortably above 4.5:1 */
    color: color-mix(in srgb, var(--accent) 40%, var(--mix-role-anchor));
  }

  .portrait-panel {
    background: linear-gradient(
      180deg,
      color-mix(in srgb, var(--accent) 12%, var(--mix-surface)) 0%,
      color-mix(in srgb, var(--accent) 28%, var(--mix-surface)) 100%
    );
  }
}

/* Safari 14 (in the build targets) has no aspect-ratio: keep the initials round */
@supports not (aspect-ratio: 1) {
  .portrait-panel > .portrait-fallback {
    width: 160px;
    height: 160px;
  }
}

@media (max-width: 960px) {
  .climbed-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 860px) {
  .profile {
    padding-inline: 24px;
  }

  .profile-layout {
    grid-template-columns: minmax(0, 300px) minmax(0, 1fr);
  }

  .portrait-panel {
    min-height: calc(min(60vh, 520px) + 56px);
    padding: 28px 18px;
  }

  .portrait-panel > .portrait-image {
    height: min(60vh, 520px);
  }
}

@media (max-width: 640px) {
  .profile {
    padding: 24px 20px 56px;
  }

  .profile-layout {
    grid-template-areas:
      'header'
      'portrait'
      'body';
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto;
  }

  .profile-header {
    padding-top: 0;
    margin-bottom: 24px;
  }

  .profile-header h1::after {
    margin-top: 16px;
  }

  .portrait-panel {
    min-height: calc(min(58vh, 460px) + 56px);
    border-radius: 22px;
  }

  .portrait-panel > .portrait-image {
    height: min(58vh, 460px);
  }

  .intro {
    font-size: 0.95rem;
  }

  .climbed-section {
    margin-top: 36px;
    padding-top: 28px;
  }

  .climbed-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 12px;
  }

  .profile-footer {
    margin-top: 32px;
    padding-top: 22px;
  }

  .sibling-nav {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }

  .sibling-link {
    padding: 12px;
  }

  .sibling-link.next {
    grid-column: 2;
  }

  .sibling-name {
    font-size: 0.86rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .climbed-grid-wrap,
  .climbed-toggle,
  .toggle-icon,
  .sibling-link {
    transition: none;
  }

  .climbed-item.is-extra {
    animation: none;
  }
}
</style>
