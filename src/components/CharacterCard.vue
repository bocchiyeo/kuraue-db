<template>
  <article
    class="character-card"
    :class="{ 'has-portrait': showPortrait }"
    :style="{ '--accent': character.accent }"
  >
    <div v-if="showPortrait" class="portrait">
      <img
        class="portrait-image"
        :class="{ 'is-loaded': imageLoaded }"
        :src="character.image"
        alt=""
        width="760"
        height="1630"
        loading="lazy"
        decoding="async"
        @load="imageLoaded = true"
        @error="imageFailed = true"
      />
    </div>

    <div class="card-body">
      <header class="card-header">
        <span v-if="!showPortrait" class="avatar monogram" aria-hidden="true">{{ initials }}</span>

        <div class="identity">
          <p class="role">{{ character.role }}</p>
          <h2>{{ character.name }}</h2>
          <p class="japanese-name" lang="ja">{{ character.japaneseName }}</p>
        </div>
      </header>

      <div class="intro" v-html="introHtml" />
    </div>
  </article>
</template>

<script setup>
import { computed, ref } from 'vue'
import { renderMarkdown } from '../utils/markdown'

const props = defineProps({
  character: {
    type: Object,
    required: true,
  },
})

const imageLoaded = ref(false)
// Hotlinked art can disappear; fall back to the monogram rather than an empty panel.
const imageFailed = ref(false)
const showPortrait = computed(() => Boolean(props.character.image) && !imageFailed.value)

const initials = computed(() =>
  props.character.name
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2),
)

// Intros sit under the card's h2, so Markdown headings are dropped to keep the outline intact.
const introHtml = computed(() =>
  renderMarkdown(props.character.content, { keepLine: (line) => !/^#{1,6}\s/.test(line) }),
)
</script>

<style scoped>
.character-card {
  display: flex;
  height: 100%;
  overflow: hidden;
  border: 1px solid rgba(40, 79, 59, 0.1);
  border-top: 4px solid var(--accent);
  border-radius: 22px;
  background: #fbfaf7;
  box-shadow: 0 12px 34px rgba(35, 56, 42, 0.07);
  transition:
    transform 0.24s ease,
    box-shadow 0.24s ease;
}

.character-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 20px 42px rgba(35, 56, 42, 0.12);
}

.card-body {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
}

/* Portrait panel: the official full-body art stands on a soft accent wash */
.portrait {
  position: relative;
  display: flex;
  width: 38%;
  max-width: 220px;
  flex: 0 0 auto;
  align-items: flex-end;
  justify-content: center;
  overflow: hidden;
  /* Headroom above the figure: short cards are only as tall as the art, so
     without this the hover lift pushes the top of the head out of the panel. */
  padding-top: 24px;
  background: linear-gradient(180deg, #f4f1ea 0%, #e9efe6 100%);
}

.portrait-image {
  display: block;
  width: auto;
  /* Leaves room for the 1.02 hover scale so the sides aren't clipped either */
  max-width: 96%;
  height: 100%;
  max-height: 400px;
  min-height: 300px;
  object-fit: contain;
  object-position: center bottom;
  opacity: 0;
  transform: translateY(10px);
  transform-origin: center bottom;
  transition:
    opacity 0.5s ease,
    transform 0.6s var(--ease-out-soft);
}

.portrait-image.is-loaded {
  opacity: 1;
  transform: none;
}

.character-card:hover .portrait-image.is-loaded {
  transform: translateY(-4px) scale(1.02);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 24px 24px 0;
}

.avatar {
  display: grid;
  width: 64px;
  height: 64px;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 50%;
}

.monogram {
  background: #eef2ec;
  box-shadow: inset 0 0 0 2px var(--accent);
  color: #284f3b;
  font-size: 1.25rem;
  font-weight: 750;
  letter-spacing: 0.02em;
}

.identity {
  min-width: 0;
}

.role {
  margin: 0 0 4px;
  color: #65806c;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.identity h2 {
  margin: 0;
  color: #284f3b;
  font-size: 1.4rem;
  font-weight: 750;
  letter-spacing: -0.025em;
  line-height: 1.2;
}

.japanese-name {
  margin: 3px 0 0;
  color: #88928a;
  font-size: 0.82rem;
}

.intro {
  flex: 1;
  padding: 18px 24px 4px;
  color: #4c5b51;
  font-size: 0.92rem;
  line-height: 1.75;
}

.intro :deep(p) {
  margin: 0 0 0.9rem;
}

/* Accent tints. Kept in @supports so the minifier can't merge away the plain
   fallbacks above, which older Safari (no color-mix) relies on. */
@supports (color: color-mix(in srgb, red, red)) {
  .monogram {
    background: color-mix(in srgb, var(--accent) 18%, #fff);
    box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--accent) 45%, transparent);
    color: color-mix(in srgb, var(--accent) 70%, #1f3d2e);
  }

  .role {
    color: color-mix(in srgb, var(--accent) 65%, #284f3b);
  }

  .portrait {
    background: linear-gradient(
      180deg,
      color-mix(in srgb, var(--accent) 10%, #fbfaf7) 0%,
      color-mix(in srgb, var(--accent) 24%, #fbfaf7) 100%
    );
  }
}

/* Phones: portrait becomes an upper-body banner above the text */
@media (max-width: 520px) {
  .character-card.has-portrait {
    flex-direction: column;
  }

  .portrait {
    width: 100%;
    max-width: none;
    height: 230px;
    align-items: flex-start;
    padding-top: 0;
  }

  .portrait-image {
    width: 62%;
    max-width: 240px;
    height: auto;
    min-height: 0;
    max-height: none;
    object-fit: cover;
    object-position: center top;
    margin-top: 14px;
  }

  .card-header {
    padding: 20px 18px 0;
  }

  .intro {
    padding-inline: 18px;
  }
}
</style>
