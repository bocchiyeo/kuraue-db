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

          <nav
            v-if="previous || next"
            class="sibling-nav reveal"
            style="--i: 5"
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

          <CharacterArtCredit class="art-credit reveal" style="--i: 6" />
        </div>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import ActionButton from '../components/ActionButton.vue'
import CharacterArtCredit from '../components/CharacterArtCredit.vue'
import CharacterPortrait from '../components/CharacterPortrait.vue'
import characters from '../data/characters'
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

// Intros sit under the page's h1, so Markdown headings are dropped to keep the outline intact.
const introHtml = computed(() =>
  renderMarkdown(character.value?.content || '', {
    keepLine: (line) => !/^#{1,6}\s/.test(line),
  }),
)
</script>

<style scoped>
.character-page {
  --forest: #284f3b;
  --forest-deep: #1f3d2e;
  --muted: #718078;
  --line: rgba(40, 79, 59, 0.14);
  min-height: calc(100vh - 72px);
  background: #f4efe8;
  color: #25332b;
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
  color: var(--forest);
  font-size: 0.84rem;
  font-weight: 700;
  text-decoration: none;
}

.back-link:hover {
  color: var(--forest-deep);
}

.back-link:focus-visible,
.sibling-link:focus-visible {
  outline: 3px solid #63876d;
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
  border: 1px solid rgba(40, 79, 59, 0.1);
  border-radius: 26px;
  background: linear-gradient(180deg, #f4f1ea 0%, #e9efe6 100%);
  box-shadow: 0 16px 40px rgba(35, 56, 42, 0.09);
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
  color: #4c6655;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.17em;
  text-transform: uppercase;
}

.profile-header h1 {
  margin: 0;
  color: var(--forest-deep);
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
  color: #666f68;
  font-size: 1.05rem;
}

.intro {
  max-width: 620px;
  padding: 26px 0 4px;
  color: #4c5b51;
  font-size: 1rem;
  line-height: 1.85;
}

.intro :deep(p) {
  margin: 0 0 1rem;
}

.intro :deep(a) {
  color: #426e50;
  text-underline-offset: 3px;
}

.sibling-nav {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  max-width: 620px;
  margin-top: 22px;
  padding-top: 22px;
  border-top: 1px solid var(--line);
}

.sibling-link {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  padding: 14px 16px;
  border: 1px solid rgba(40, 79, 59, 0.12);
  border-left: 4px solid var(--sibling-accent);
  border-radius: 14px;
  background: #fbfaf7;
  color: var(--forest);
  text-decoration: none;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}

.sibling-link:hover,
.sibling-link:focus-visible {
  transform: translateY(-2px);
  box-shadow: 0 12px 26px rgba(35, 56, 42, 0.1);
}

.sibling-link.next {
  grid-column: 2;
  justify-content: flex-end;
  border-right: 4px solid var(--sibling-accent);
  border-left-width: 1px;
  border-left-color: rgba(40, 79, 59, 0.12);
  text-align: right;
}

.sibling-text {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 2px;
}

.sibling-label {
  color: #829087;
  font-size: 0.64rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.sibling-name {
  color: var(--forest-deep);
  font-size: 0.95rem;
  font-weight: 700;
  line-height: 1.3;
  overflow-wrap: break-word;
}

.art-credit {
  max-width: 620px;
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
  border: 1px solid var(--line);
  border-radius: 24px;
  background: #fbfaf7;
  box-shadow: 0 18px 48px rgba(35, 56, 42, 0.08);
  text-align: center;
}

.not-found-card .eyebrow {
  color: #65806c;
}

.not-found-card h1 {
  margin: 0;
  color: var(--forest-deep);
  font-size: clamp(2rem, 5vw, 3rem);
  line-height: 1.1;
}

.not-found-card p:not(.eyebrow) {
  margin: 14px 0 24px;
  color: var(--muted);
}

/* Accent tints. Kept in @supports so the minifier can't merge away the plain
   fallbacks above, which older Safari (no color-mix) relies on. */
@supports (color: color-mix(in srgb, red, red)) {
  .role {
    /* 45% accent on deep green keeps every character's role above 4.5:1 */
    color: color-mix(in srgb, var(--accent) 45%, #1f3d2e);
  }

  .portrait-panel {
    background: linear-gradient(
      180deg,
      color-mix(in srgb, var(--accent) 10%, #fbfaf7) 0%,
      color-mix(in srgb, var(--accent) 26%, #fbfaf7) 100%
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

  .sibling-nav {
    grid-template-columns: minmax(0, 1fr);
  }

  .sibling-link.next {
    grid-column: auto;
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
  .sibling-link {
    transition: none;
  }
}
</style>
