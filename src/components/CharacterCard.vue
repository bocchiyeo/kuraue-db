<template>
  <router-link
    :to="`/characters/${character.slug}`"
    class="character-card"
    :style="{ '--accent': character.accent }"
  >
    <span class="card-portrait">
      <span class="card-art">
        <CharacterPortrait :character="character" />
      </span>
    </span>
    <div class="card-caption">
      <h2 class="card-name">{{ character.name }}</h2>
      <span class="card-japanese" lang="ja">{{ character.japaneseName }}</span>
      <span class="card-role">{{ character.role }}</span>
    </div>
  </router-link>
</template>

<script setup>
// Characters listing entry: the official full-body art with the character's name,
// Japanese name and role underneath, linking to the character's page.
import CharacterPortrait from './CharacterPortrait.vue'

defineProps({
  character: {
    type: Object,
    required: true,
  },
})
</script>

<style scoped>
/* A column so cards in the same row stretch to equal height (the caption grows) */
.character-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--border-subtle);
  border-radius: 22px;
  background: var(--bg-surface);
  box-shadow: var(--shadow-md);
  color: inherit;
  text-decoration: none;
  transition:
    transform 0.24s ease,
    box-shadow 0.24s ease,
    border-color 0.24s ease;
}

.character-card:hover,
.character-card:focus-visible {
  transform: translateY(-5px);
  border-color: var(--border-default);
  box-shadow: var(--shadow-lg);
}

.character-card:focus-visible {
  outline: 3px solid var(--focus-ring);
  outline-offset: 4px;
}

/* The official full-body art on a soft accent wash */
.card-portrait {
  position: relative;
  display: block;
  aspect-ratio: 5 / 8;
  overflow: hidden;
  background: linear-gradient(180deg, var(--bg-portrait-start) 0%, var(--bg-portrait-end) 100%);
}

/* The art box is centred with equal room above and below. That margin is what
   keeps the hover scale (from the centre) from pushing the art out of the panel. */
.card-art {
  position: absolute;
  top: 6%;
  right: 4%;
  bottom: 6%;
  left: 4%;
  transform-origin: center;
  transition: transform 0.6s var(--ease-out-soft);
}

.card-art > .portrait-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
  object-position: center;
}

.card-art > .portrait-fallback {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 52%;
  font-size: clamp(1.4rem, 4vw, 2.2rem);
  transform: translate(-50%, -50%);
}

.character-card:hover .card-art,
.character-card:focus-visible .card-art {
  transform: scale(1.03);
}

.card-caption {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  padding: 14px 16px 16px;
  border-top: 3px solid var(--accent, var(--text-accent));
}

.card-name {
  margin: 0;
  color: var(--text-heading);
  font-size: 1.05rem;
  font-weight: 750;
  letter-spacing: -0.02em;
  line-height: 1.25;
}

.card-japanese {
  margin-top: 2px;
  color: var(--text-muted);
  font-size: 0.78rem;
}

.card-role {
  margin-top: 8px;
  color: var(--text-eyebrow);
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  line-height: 1.45;
  text-transform: uppercase;
}

@supports (color: color-mix(in srgb, red, red)) {
  .card-portrait {
    background: linear-gradient(
      180deg,
      color-mix(in srgb, var(--accent) 12%, var(--mix-surface)) 0%,
      color-mix(in srgb, var(--accent) 28%, var(--mix-surface)) 100%
    );
  }

  .character-card:hover,
  .character-card:focus-visible {
    border-color: color-mix(in srgb, var(--accent) 50%, var(--border-default));
  }

  /* 40% accent against the theme anchor keeps every character's role comfortably above 4.5:1 */
  .card-role {
    color: color-mix(in srgb, var(--accent) 40%, var(--mix-role-anchor));
  }
}

/* Safari 14 (in the build targets) has no aspect-ratio. The art is absolutely
   positioned, so a spacer gives the portrait panel its 5:8 height. */
@supports not (aspect-ratio: 1) {
  .card-portrait::before {
    content: '';
    display: block;
    padding-top: 160%;
  }

  .card-art > .portrait-fallback {
    width: 88px;
    height: 88px;
  }
}

@media (max-width: 600px) {
  .card-caption {
    padding: 12px 12px 14px;
  }

  .card-name {
    font-size: 0.95rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .character-card,
  .card-art {
    transition: none;
  }
}
</style>
