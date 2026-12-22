<template>
  <q-page class="mountain-page">
    <div v-if="!mountain" class="not-found">
      <div class="not-found-card">
        <p class="eyebrow">Trail not found</p>
        <h1>This peak isn't in the journal yet.</h1>
        <p>Head back to the archive to find another mountain.</p>
        <ActionButton label="Explore mountains" to="/mountains" />
      </div>
    </div>

    <template v-else>
      <header class="mountain-hero" :style="{ '--mountain-image': `url('${mountain.image}')` }">
        <div class="hero-photo" aria-hidden="true" />
        <div class="hero-scrim" />
        <div class="hero-inner">
          <div class="hero-copy">
            <h1 class="reveal" style="--i: 0">{{ mountain.name }}</h1>
            <p v-if="mountain.japaneseName" class="japanese-name reveal" style="--i: 1">{{ mountain.japaneseName }}</p>
            <p class="hero-summary reveal" style="--i: 2">{{ mountain.summary }}</p>
          </div>
        </div>
        <div class="hero-attribution reveal" style="--i: 4">
          <span class="hero-location">{{ mountain.region }}</span>
          <a
            v-if="mountain.photoSource"
            :href="mountain.photoSource"
            target="_blank"
            rel="noreferrer"
          >Photo source &amp; license</a>
          <span v-else>Illustrative landscape</span>
        </div>
      </header>

      <main class="profile-content">
        <section class="fact-strip reveal" style="--i: 3" aria-label="Mountain details">
          <div class="fact">
            <span>Elevation</span>
            <strong>{{ mountain.elevation }}</strong>
          </div>
          <div class="fact">
            <span>Difficulty</span>
            <strong>{{ mountain.difficulty }}</strong>
          </div>
          <div class="fact">
            <span>Best season</span>
            <strong>{{ mountain.bestSeason }}</strong>
          </div>
          <div class="fact episodes-fact">
            <span>Featured in</span>
            <strong>{{ mountain.episodes }}</strong>
          </div>
        </section>

        <section
          v-if="climbers.length"
          class="climbers-band reveal"
          style="--i: 4"
          aria-labelledby="climbers-heading"
        >
          <div class="climbers-header">
            <h2 id="climbers-heading" class="eyebrow dark">Climbed by</h2>
            <span class="climbers-count">
              {{ climbers.length }} {{ climbers.length === 1 ? 'climber' : 'climbers' }}
            </span>
          </div>
          <ul class="climbers-list">
            <li v-for="climber in climbers" :key="climber.slug">
              <ClimberChip :character="climber" />
            </li>
          </ul>
        </section>

        <article class="article-panel reveal" style="--i: 5">
          <div class="article-heading">
            <p class="eyebrow dark">The story behind the climb</p>
            <span class="article-mark" aria-hidden="true"><q-icon name="landscape" size="22px" /></span>
          </div>
          <div class="markdown-body" v-html="renderedHtml" />
          <router-link class="back-link" to="/mountains">
            <q-icon name="west" size="18px" />
            Back to all mountains
          </router-link>
        </article>

        <nav
          v-if="previous || next"
          class="sibling-nav reveal"
          style="--i: 6"
          aria-label="Other mountains"
        >
          <router-link
            v-if="previous"
            class="sibling-link previous"
            :to="`/mountains/${previous.slug}`"
          >
            <q-icon name="west" size="18px" aria-hidden="true" />
            <span class="sibling-text">
              <span class="sibling-label">Previous</span>
              <span class="sibling-name">{{ previous.name }}</span>
              <span class="sibling-meta">{{ previous.elevation }}</span>
            </span>
          </router-link>
          <router-link v-if="next" class="sibling-link next" :to="`/mountains/${next.slug}`">
            <span class="sibling-text">
              <span class="sibling-label">Next</span>
              <span class="sibling-name">{{ next.name }}</span>
              <span class="sibling-meta">{{ next.elevation }}</span>
            </span>
            <q-icon name="east" size="18px" aria-hidden="true" />
          </router-link>
        </nav>

        <CharacterArtCredit v-if="climbers.length" class="art-credit reveal" style="--i: 7" />
      </main>
    </template>
  </q-page>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import ActionButton from '../components/ActionButton.vue'
import CharacterArtCredit from '../components/CharacterArtCredit.vue'
import ClimberChip from '../components/ClimberChip.vue'
import { getClimbersForMountain } from '../data/climbs/index.js'
import mountains from '../data/mountains'
import { renderMarkdown } from '../utils/markdown'

const route = useRoute()

// mountains is already sorted by `order`, so neighbours in the array are the
// previous and next peaks.
const index = computed(() => mountains.findIndex((entry) => entry.slug === route.params.slug))
const mountain = computed(() => mountains[index.value] || null)
const previous = computed(() => (index.value > 0 ? mountains[index.value - 1] : null))
const next = computed(() =>
  index.value >= 0 && index.value < mountains.length - 1 ? mountains[index.value + 1] : null,
)

const climbers = computed(() => (mountain.value ? getClimbersForMountain(mountain.value.slug) : []))

// The profile title and quick-fact lines are already shown in the hero and fact strip.
const keepProfileLine = (line, index) => {
  if (index === 0 && /^#\s+/.test(line)) return false
  return !/^\*\*(?:Elevation|Location|Anime appearances?):\*\*/.test(line)
}

const renderedHtml = computed(() =>
  renderMarkdown(mountain.value?.content || '', { keepLine: keepProfileLine }),
)
</script>

<style scoped>
.mountain-page {
  background: var(--bg-page);
  color: var(--text-body);
  min-height: calc(100vh - 72px);
}

.mountain-hero {
  position: relative;
  display: flex;
  min-height: 540px;
  align-items: flex-end;
  overflow: hidden;
  padding: 42px 32px 52px;
  isolation: isolate;
  background-color: #344c3c;
  color: #fff;
}

/* Photo sits on its own layer so it can settle in without moving the text */
.hero-photo {
  position: absolute;
  z-index: -1;
  inset: 0;
  background-image: var(--mountain-image);
  background-position: center 48%;
  background-size: cover;
  animation: hero-settle 1.6s var(--ease-out-soft) both;
}

.mountain-hero::before,
.hero-scrim {
  position: absolute;
  inset: 0;
}

.mountain-hero::before {
  content: '';
  background: linear-gradient(180deg, rgba(14, 27, 19, 0.23), rgba(14, 27, 19, 0.08) 28%, rgba(14, 27, 19, 0.76));
}

.hero-scrim {
  background: linear-gradient(90deg, rgba(14, 27, 19, 0.34), transparent 78%);
}

.hero-inner {
  position: relative;
  z-index: 1;
  width: min(1120px, 100%);
  margin: 0 auto;
}

.hero-copy {
  max-width: 760px;
}

.eyebrow {
  margin: 0 0 14px;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.17em;
  text-transform: uppercase;
}

.hero-copy h1 {
  margin: 0;
  font-size: clamp(3rem, 7vw, 5.8rem);
  font-weight: 750;
  letter-spacing: -0.06em;
  line-height: 0.98;
}

.japanese-name {
  margin: 10px 0 0;
  color: rgba(255, 255, 255, 0.82);
  font-size: 1.15rem;
}

.hero-summary {
  max-width: 590px;
  margin: 20px 0 0;
  color: rgba(255, 255, 255, 0.86);
  font-size: 1rem;
  line-height: 1.75;
}

.hero-location {
  color: rgba(255, 255, 255, 0.8);
  font-size: 0.72rem;
  font-weight: 650;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.hero-attribution {
  position: absolute;
  right: max(32px, calc((100% - 1120px) / 2));
  bottom: 52px;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
  color: rgba(255, 255, 255, 0.72);
  font-size: 0.65rem;
}

.hero-attribution a {
  color: inherit;
  text-underline-offset: 3px;
}

.hero-attribution a:focus-visible {
  outline: 2px solid var(--gold);
  outline-offset: 2px;
  border-radius: 2px;
}

.profile-content {
  max-width: 1120px;
  margin: 0 auto;
  padding: 0 24px 72px;
}

.fact-strip {
  position: relative;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin: -28px 0 30px;
  padding: 23px 10px;
  border: 1px solid var(--border-subtle);
  border-radius: 20px;
  background: var(--bg-surface);
  box-shadow: var(--shadow-md);
}

.fact {
  display: flex;
  min-width: 0;
  flex-direction: column;
  justify-content: center;
  gap: 7px;
  padding: 2px 20px;
  border-right: 1px solid var(--border-subtle);
}

.fact:last-child {
  border-right: 0;
}

.fact span {
  color: var(--text-muted);
  font-size: 0.67rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.fact strong {
  color: var(--text-heading);
  font-size: 0.96rem;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.episodes-fact strong {
  font-size: 0.78rem;
}

.climbers-band {
  max-width: 820px;
  margin: 0 auto 24px;
  padding: 20px clamp(20px, 4vw, 32px) 22px;
  border: 1px solid var(--border-subtle);
  border-radius: 20px;
  background: var(--bg-surface);
  box-shadow: var(--shadow-sm);
}

.climbers-header {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}

.climbers-band .eyebrow.dark {
  color: var(--text-eyebrow);
}

.climbers-count {
  color: var(--text-secondary);
  font-size: 0.76rem;
  font-weight: 600;
}

.climbers-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.art-credit {
  max-width: 820px;
  margin: 22px auto 0;
}

.article-panel {
  max-width: 820px;
  margin: 0 auto;
  padding: 38px clamp(22px, 5vw, 60px) 30px;
  border: 1px solid var(--border-subtle);
  border-radius: 24px;
  background: var(--bg-surface);
  box-shadow: var(--shadow-md);
}

.article-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding-bottom: 18px;
  border-bottom: 1px solid var(--border-subtle);
}

.eyebrow.dark {
  margin: 0;
  color: var(--text-eyebrow);
}

.article-mark {
  display: grid;
  width: 42px;
  height: 42px;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 50%;
  background: var(--bg-surface-tint);
  color: var(--text-accent);
}

.markdown-body {
  padding: 28px 0 8px;
  color: var(--text-body);
  font-size: 0.98rem;
  line-height: 1.9;
}

.markdown-body :deep(h2),
.markdown-body :deep(h3) {
  margin: 2rem 0 0.8rem;
  color: var(--text-heading);
  line-height: 1.2;
}

.markdown-body :deep(h2) {
  font-size: clamp(1.35rem, 2.5vw, 1.7rem);
}

.markdown-body :deep(h3) {
  font-size: 1.12rem;
}

.markdown-body :deep(p),
.markdown-body :deep(ul),
.markdown-body :deep(ol) {
  margin: 0 0 1rem;
}

.markdown-body :deep(ul),
.markdown-body :deep(ol) {
  padding-left: 1.3rem;
}

.markdown-body :deep(blockquote) {
  margin: 1.5rem 0;
  padding: 1rem 1.2rem;
  border-left: 3px solid var(--blockquote-border);
  border-radius: 0 12px 12px 0;
  background: var(--bg-surface-subtle);
  color: var(--text-secondary);
}

.markdown-body :deep(code) {
  background: var(--bg-surface-tint);
  color: var(--text-heading);
  padding: 0.12rem 0.45rem;
  border-radius: 6px;
  font-size: 0.95em;
}

.markdown-body :deep(a) {
  color: var(--text-link);
  text-decoration-thickness: 1px;
  text-underline-offset: 3px;
}

.markdown-body :deep(a:hover) {
  color: var(--text-link-hover);
}

.markdown-body :deep(a:focus-visible) {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
  border-radius: 3px;
}

.markdown-body :deep(pre) {
  background: var(--code-block-bg);
  color: var(--code-block-text);
  padding: 1rem 1.1rem;
  border-radius: 16px;
  overflow-x: auto;
  box-shadow: inset 0 0 0 1px rgba(148, 163, 184, 0.18);
}

.markdown-body :deep(pre code) {
  background: transparent;
  padding: 0;
  border-radius: 0;
  font-size: inherit;
  color: inherit;
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  margin-top: 18px;
  padding-top: 18px;
  border-top: 1px solid var(--border-subtle);
  color: var(--text-accent);
  font-size: 0.84rem;
  font-weight: 700;
  text-decoration: none;
}

.back-link:hover {
  color: var(--text-heading);
}

.back-link:focus-visible {
  outline: 3px solid var(--focus-ring);
  outline-offset: 4px;
  border-radius: 6px;
}

.sibling-nav {
  display: grid;
  max-width: 820px;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  margin: 24px auto 0;
}

.sibling-link {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  border: 1px solid var(--border-subtle);
  border-left: 4px solid var(--text-accent);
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

.sibling-link:focus-visible {
  outline: 3px solid var(--focus-ring);
  outline-offset: 4px;
}

.sibling-link.next {
  grid-column: 2;
  justify-content: flex-end;
  border-right: 4px solid var(--text-accent);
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

.sibling-meta {
  color: var(--text-secondary);
  font-size: 0.74rem;
  line-height: 1.3;
}

.not-found {
  min-height: 60vh;
  display: flex;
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

@media (max-width: 860px) {
  .mountain-hero {
    min-height: 490px;
    padding: 32px 24px 84px;
  }

  .hero-location {
    font-size: 0.63rem;
  }

  .hero-attribution {
    right: 24px;
    bottom: 16px;
    left: 24px;
    align-items: flex-start;
    gap: 5px;
    text-align: left;
  }

  .profile-content {
    padding-inline: 20px;
  }

  .fact-strip {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    margin-top: 16px;
  }

  .fact:nth-child(2) {
    border-right: 0;
  }

  .fact:nth-child(-n + 2) {
    padding-bottom: 16px;
    border-bottom: 1px solid var(--border-subtle);
  }

  .fact:nth-child(n + 3) {
    padding-top: 16px;
  }

  .episodes-fact strong {
    font-size: 0.76rem;
  }
}

@media (max-width: 520px) {
  .mountain-hero {
    min-height: 460px;
    padding: 26px 20px 82px;
  }

  .hero-photo {
    background-position: center;
  }

  .hero-copy h1 {
    font-size: clamp(2.4rem, 11vw, 3.5rem);
  }

  .hero-summary {
    font-size: 0.9rem;
  }

  .hero-location {
    font-size: 0.64rem;
  }

  .hero-attribution {
    right: 20px;
    left: 20px;
    bottom: 16px;
    max-width: calc(100% - 40px);
  }

  .profile-content {
    padding: 0 14px 48px;
  }

  .fact-strip {
    gap: 0;
    padding: 16px 4px;
    border-radius: 16px;
  }

  .fact {
    padding-inline: 12px;
  }

  .fact strong {
    font-size: 0.85rem;
  }

  .fact span {
    font-size: 0.59rem;
  }

  .episodes-fact strong {
    font-size: 0.68rem;
  }

  .climbers-band {
    margin-bottom: 18px;
    padding: 18px 18px 20px;
    border-radius: 16px;
  }

  .article-panel {
    padding: 26px 20px 22px;
    border-radius: 18px;
  }

  .markdown-body {
    font-size: 0.92rem;
  }

  .sibling-nav {
    gap: 10px;
    margin-top: 18px;
  }

  .sibling-link {
    gap: 8px;
    padding: 12px;
  }

  .sibling-name {
    font-size: 0.86rem;
  }

  .sibling-meta {
    font-size: 0.72rem;
  }

}

@media (prefers-reduced-motion: reduce) {
  .sibling-link {
    transition: none;
  }
}
</style>
