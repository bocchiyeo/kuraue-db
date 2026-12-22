<template>
  <router-link
    :to="`/characters/${character.slug}`"
    class="climber-chip"
    :style="{ '--accent': character.accent }"
  >
    <span class="chip-avatar">
      <CharacterPortrait :character="character" />
    </span>
    <span class="chip-name">{{ character.name }}</span>
  </router-link>
</template>

<script setup>
// Compact climber chip used on mountain pages: circular head-and-shoulders crop
// of the official art plus the character's name, linking to their profile page.
import CharacterPortrait from './CharacterPortrait.vue'

defineProps({
  character: {
    type: Object,
    required: true,
  },
})
</script>

<style scoped>
.climber-chip {
  display: inline-flex;
  max-width: 100%;
  min-height: 44px;
  align-items: center;
  gap: 10px;
  padding: 5px 14px 5px 5px;
  border: 1px solid var(--border-default);
  border-radius: 999px;
  background: var(--bg-surface);
  color: var(--text-heading);
  font-size: 0.88rem;
  font-weight: 650;
  text-decoration: none;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease,
    border-color 0.2s ease;
}

.climber-chip:hover,
.climber-chip:focus-visible {
  transform: translateY(-2px);
  border-color: var(--border-strong);
  box-shadow: var(--shadow-sm);
}

.climber-chip:focus-visible {
  outline: 3px solid var(--focus-ring);
  outline-offset: 3px;
}

.chip-avatar {
  position: relative;
  display: block;
  width: 36px;
  height: 36px;
  flex: 0 0 auto;
  overflow: hidden;
  border: 2px solid var(--accent, var(--text-accent));
  border-radius: 50%;
  background: linear-gradient(180deg, var(--bg-portrait-start) 0%, var(--bg-portrait-end) 100%);
}

.chip-avatar > .portrait-image {
  position: absolute;
  top: 10%;
  left: 0;
  width: 100%;
  height: auto;
}

.chip-avatar > .portrait-fallback {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  box-shadow: none;
  font-size: 0.78rem;
}

.chip-name {
  min-width: 0;
  line-height: 1.25;
  overflow-wrap: break-word;
}

/* Accent tints. Kept in @supports so the minifier can't merge away the plain
   fallbacks above, which older Safari (no color-mix) relies on. */
@supports (color: color-mix(in srgb, red, red)) {
  .chip-avatar {
    border-color: color-mix(in srgb, var(--accent) 65%, var(--mix-role-anchor));
    background: linear-gradient(
      180deg,
      color-mix(in srgb, var(--accent) 14%, var(--mix-surface)) 0%,
      color-mix(in srgb, var(--accent) 32%, var(--mix-surface)) 100%
    );
  }

  .climber-chip:hover,
  .climber-chip:focus-visible {
    border-color: color-mix(in srgb, var(--accent) 55%, var(--border-default));
  }
}

@media (prefers-reduced-motion: reduce) {
  .climber-chip {
    transition: none;
  }
}
</style>
