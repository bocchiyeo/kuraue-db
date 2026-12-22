<template>
  <q-page class="home-page">
    <section class="hero" aria-labelledby="home-title">
      <div class="hero-content">
        <p class="eyebrow reveal" style="--i: 0">
          <q-icon name="landscape" size="16px" /> Yama no Susume
        </p>
        <h1 id="home-title" class="reveal" style="--i: 1">Welcome to<br />KuraueDB</h1>
        <p class="hero-description reveal" style="--i: 2">
          Discover the mountains Hinata and her friends climbed, and meet the friends behind every
          summit.
        </p>
        <div class="hero-actions reveal" style="--i: 3">
          <button
            type="button"
            class="hero-link hero-link-primary"
            @click="scrollToSection(featuredSection)"
          >
            Explore the mountains
            <q-icon name="south" size="17px" aria-hidden="true" />
          </button>
          <button type="button" class="hero-link" @click="scrollToSection(charactersSection)">
            Meet the characters
            <q-icon name="south" size="17px" aria-hidden="true" />
          </button>
        </div>
      </div>
      <p class="hero-caption reveal" style="--i: 5">A fan-made mountain guide</p>
    </section>

    <section
      ref="featuredSection"
      class="home-section featured-section"
      tabindex="-1"
      aria-labelledby="featured-title"
    >
      <div class="section-heading">
        <div>
          <p class="eyebrow dark">From the archive</p>
          <h2 id="featured-title">A few places to begin</h2>
        </div>
        <router-link class="section-link" to="/mountains">
          All {{ mountains.length }} mountains
          <q-icon name="arrow_forward" size="17px" aria-hidden="true" />
        </router-link>
      </div>

      <div class="mountains-grid">
        <MountainCard
          v-for="(mountain, index) in featuredMountains"
          :key="mountain.slug"
          class="reveal"
          :mountain="mountain"
          :link-to="`/mountains/${mountain.slug}`"
          :style="{ '--i': index + 4 }"
        />
      </div>
    </section>

    <section
      ref="charactersSection"
      class="home-section characters-section"
      tabindex="-1"
      aria-labelledby="characters-title"
    >
      <div class="section-heading">
        <div>
          <p class="eyebrow">The climbers · {{ characters.length }} friends</p>
          <h2 id="characters-title">Meet the characters</h2>
        </div>
        <router-link class="section-link section-link-light" to="/characters">
          All characters
          <q-icon name="arrow_forward" size="17px" aria-hidden="true" />
        </router-link>
      </div>

      <ul class="characters-row" aria-label="Characters">
        <li v-for="(character, index) in characters" :key="character.slug">
          <HomeCharacterCard class="reveal" :character="character" :style="{ '--i': index + 1 }" />
        </li>
      </ul>

      <CharacterArtCredit class="art-credit" />
    </section>
  </q-page>
</template>

<script setup>
import { ref } from 'vue'
import CharacterArtCredit from '../components/CharacterArtCredit.vue'
import HomeCharacterCard from '../components/HomeCharacterCard.vue'
import MountainCard from '../components/MountainCard.vue'
import characters from '../data/characters'
import mountains from '../data/mountains'

const featuredMountains = mountains.slice(0, 3)

const featuredSection = ref(null)
const charactersSection = ref(null)

// The header is fixed, so offset by its height to keep the section heading visible.
// Focus moves to the section so keyboard and screen reader users continue from there.
// It happens before the scroll: Safari 14 ignores preventScroll and would scroll the
// section into view, and the header-offset scroll below must be the one that wins.
function scrollToSection(section) {
  if (!section) return
  section.focus({ preventScroll: true })
  const header = document.querySelector('.q-header')
  const offset = header ? header.offsetHeight : 0
  const top = section.getBoundingClientRect().top + window.scrollY - offset
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' })
}
</script>

<style scoped>
.hero {
  position: relative;
  display: flex;
  min-height: clamp(560px, calc(100svh - 72px), 820px);
  align-items: center;
  overflow: hidden;
  padding: 80px max(7vw, calc((100vw - 1200px) / 2));
  background-color: #283b30;
  background-image:
    linear-gradient(
      90deg,
      rgba(16, 29, 21, 0.82) 0%,
      rgba(16, 29, 21, 0.56) 47%,
      rgba(16, 29, 21, 0.08) 100%
    ),
    linear-gradient(0deg, rgba(16, 29, 21, 0.34), transparent 45%),
    url('https://images.alphacoders.com/761/761908.jpg');
  background-position: center;
  background-size: cover;
  color: #fff;
}

.hero-content {
  width: min(700px, 100%);
  padding: 24px 0 40px;
}

.eyebrow {
  display: flex;
  align-items: center;
  gap: 9px;
  margin: 0 0 22px;
  color: var(--gold);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.hero h1 {
  margin: 0;
  font-size: clamp(3.4rem, 8vw, 6.8rem);
  font-weight: 700;
  letter-spacing: -0.075em;
  line-height: 0.98;
}

.hero-description {
  max-width: 520px;
  margin: 24px 0 30px;
  color: rgba(255, 255, 255, 0.84);
  font-size: clamp(1rem, 1.7vw, 1.18rem);
  line-height: 1.75;
}

.hero-link {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-size: 0.88rem;
  font-weight: 700;
  text-decoration: none;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}

.hero-link {
  padding: 13px 18px;
  border: 1px solid rgba(255, 255, 255, 0.66);
  border-radius: 999px;
  background: transparent;
  color: #fff;
  cursor: pointer;
  font-family: inherit;
  line-height: inherit;
  transition:
    background 0.2s ease,
    color 0.2s ease,
    transform 0.2s ease;
}

.hero-link-primary {
  border-color: var(--gold);
  background: var(--gold);
  color: #284f3b;
}

.hero-link:hover,
.hero-link:focus-visible {
  transform: translateY(-2px);
  background: #fff;
  color: #284f3b;
}

.hero-link:focus-visible {
  outline: 3px solid var(--gold);
  outline-offset: 3px;
}

.hero-link-primary:hover,
.hero-link-primary:focus-visible {
  border-color: #fff;
}

.hero-caption {
  position: absolute;
  right: max(7vw, calc((100vw - 1200px) / 2));
  bottom: 24px;
  margin: 0;
  color: rgba(255, 255, 255, 0.72);
  font-size: 0.7rem;
  letter-spacing: 0.04em;
}

.home-section {
  padding: 84px max(7vw, calc((100vw - 1200px) / 2)) 100px;
}

.home-section:focus {
  outline: none;
}

.featured-section {
  background: linear-gradient(180deg, var(--bg-page) 0%, var(--bg-page-alt) 100%);
}

.characters-section {
  padding-bottom: 72px;
  border-top: 1px solid var(--border-subtle);
  background: linear-gradient(180deg, var(--home-band-start) 0%, var(--home-band-end) 100%);
  color: #fff;
}

.section-heading {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px 24px;
  margin-bottom: 30px;
}

.eyebrow.dark {
  color: var(--text-eyebrow);
}

.section-heading .eyebrow {
  margin-bottom: 10px;
}

.section-heading h2 {
  margin: 0;
  color: var(--text-heading);
  font-size: clamp(1.8rem, 4vw, 2.7rem);
  letter-spacing: -0.055em;
  line-height: 1.1;
}

.characters-section .section-heading h2 {
  color: #fbfaf7;
}

/* One quiet "see all" link per section; the cards are the main way in */
.section-link {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 8px;
  padding: 11px 16px;
  border: 1px solid var(--border-strong);
  border-radius: 999px;
  color: var(--text-accent);
  font-size: 0.85rem;
  font-weight: 700;
  text-decoration: none;
  transition:
    background 0.2s ease,
    border-color 0.2s ease,
    color 0.2s ease,
    transform 0.2s ease;
}

.section-link:hover,
.section-link:focus-visible {
  transform: translateY(-2px);
  border-color: var(--text-accent);
  background: var(--text-accent);
  color: var(--text-on-accent);
}

.section-link:focus-visible {
  outline: 3px solid var(--focus-ring);
  outline-offset: 3px;
}

.section-link-light {
  border-color: rgba(255, 255, 255, 0.5);
  color: #fff;
}

.section-link-light:hover,
.section-link-light:focus-visible {
  border-color: var(--gold);
  background: var(--gold);
  color: #284f3b;
}

.section-link-light:focus-visible {
  outline-color: var(--gold);
}

.mountains-grid {
  display: grid;
  max-width: 1200px;
  margin: 0 auto;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 24px;
}

.characters-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  margin: 0;
  padding: 4px 0 0;
  gap: 28px 12px;
  list-style: none;
}

.characters-row > li {
  display: flex;
}

/* The credit component styles itself for light pages; lighten it on the dark band */
.characters-section .art-credit {
  max-width: 760px;
  margin: 28px 0 0;
  color: rgba(255, 255, 255, 0.66);
}

.characters-section .art-credit :deep(a:hover) {
  color: #fff;
}

.characters-section .art-credit :deep(a:focus-visible) {
  outline: 2px solid var(--gold);
  outline-offset: 2px;
  border-radius: 2px;
}

@media (max-width: 900px) {
  .mountains-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  /* Narrower screens: the avatars wrap into centred rows */
  .characters-row {
    justify-content: center;
    gap: 22px 12px;
  }

  .characters-section .art-credit {
    margin-top: 18px;
  }
}

@media (max-width: 640px) {
  .hero {
    min-height: min(720px, max(590px, calc(100svh - 72px)));
    align-items: flex-end;
    padding: 60px 24px 100px;
    background-image:
      linear-gradient(90deg, rgba(16, 29, 21, 0.63), rgba(16, 29, 21, 0.12)),
      linear-gradient(0deg, rgba(16, 29, 21, 0.78), rgba(16, 29, 21, 0.02) 90%),
      url('https://images.alphacoders.com/761/761908.jpg');
  }

  .hero-content {
    padding: 0;
  }

  .hero h1 {
    font-size: clamp(3.3rem, 15vw, 5rem);
  }

  .hero-description {
    max-width: 440px;
    margin: 18px 0 24px;
    font-size: 0.98rem;
  }

  .hero-caption {
    right: 24px;
    bottom: 18px;
    left: 24px;
    font-size: 0.64rem;
  }

  .home-section {
    padding: 64px 18px 76px;
  }

  .characters-section {
    padding-bottom: 60px;
  }

  .section-heading {
    align-items: flex-start;
    flex-direction: column;
    margin-bottom: 24px;
  }

  .characters-row {
    gap: 22px 10px;
  }

  .mountains-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 18px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .hero-link,
  .section-link {
    transition: none;
  }
}
</style>
