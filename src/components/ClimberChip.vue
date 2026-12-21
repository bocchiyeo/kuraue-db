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
  border: 1px solid rgba(40, 79, 59, 0.14);
  border-radius: 999px;
  background: #fbfaf7;
  color: #1f3d2e;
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
  border-color: rgba(40, 79, 59, 0.34);
  box-shadow: 0 10px 22px rgba(35, 56, 42, 0.1);
}

.climber-chip:focus-visible {
  outline: 3px solid #63876d;
  outline-offset: 3px;
}

.chip-avatar {
  position: relative;
  display: block;
  width: 36px;
  height: 36px;
  flex: 0 0 auto;
  overflow: hidden;
  border: 2px solid var(--accent, #284f3b);
  border-radius: 50%;
  background: linear-gradient(180deg, #f4f1ea 0%, #e9efe6 100%);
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
    border-color: color-mix(in srgb, var(--accent) 65%, #1f3d2e);
    background: linear-gradient(
      180deg,
      color-mix(in srgb, var(--accent) 14%, #fbfaf7) 0%,
      color-mix(in srgb, var(--accent) 32%, #fbfaf7) 100%
    );
  }

  .climber-chip:hover,
  .climber-chip:focus-visible {
    border-color: color-mix(in srgb, var(--accent) 55%, rgba(40, 79, 59, 0.2));
  }
}

@media (prefers-reduced-motion: reduce) {
  .climber-chip {
    transition: none;
  }
}
</style>
