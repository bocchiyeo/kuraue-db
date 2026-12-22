<template>
  <router-link
    :to="`/characters/${character.slug}`"
    class="home-character"
    :style="{ '--accent': character.accent }"
  >
    <span class="avatar">
      <CharacterPortrait :character="character" />
    </span>
    <span class="name">{{ character.name }}</span>
  </router-link>
</template>

<script setup>
// Homepage teaser: a round head-and-shoulders crop of the official art and the
// character's name. The Characters page is the full listing (role, Japanese name),
// so this stays deliberately light. CharacterPortrait handles lazy loading and the
// initials fallback when the hotlinked art fails.
import CharacterPortrait from './CharacterPortrait.vue'

defineProps({
  character: {
    type: Object,
    required: true,
  },
})
</script>

<style scoped>
.home-character {
  --avatar-size: 116px;
  --label-room: 24px;

  display: flex;
  width: calc(var(--avatar-size) + var(--label-room));
  flex-direction: column;
  align-items: center;
  gap: 12px;
  color: #fff;
  text-align: center;
  text-decoration: none;
}

.home-character:focus-visible {
  outline: none;
}

/* The art is used at the full width of the circle, so every head stays inside it
   even though some characters stand off-centre in the source image. */
.avatar {
  position: relative;
  display: block;
  width: var(--avatar-size);
  height: var(--avatar-size);
  overflow: hidden;
  border: 3px solid rgba(255, 255, 255, 0.85);
  border-radius: 50%;
  background: linear-gradient(180deg, var(--bg-portrait-start) 0%, var(--bg-portrait-end) 100%);
  box-shadow: 0 10px 26px rgba(8, 20, 13, 0.28);
  transition:
    transform 0.24s ease,
    box-shadow 0.24s ease,
    border-color 0.24s ease;
}

.home-character:hover .avatar,
.home-character:focus-visible .avatar {
  border-color: #fff;
  box-shadow: 0 16px 34px rgba(8, 20, 13, 0.36);
  transform: translateY(-4px);
}

.home-character:focus-visible .avatar {
  outline: 3px solid var(--gold);
  outline-offset: 4px;
}

.avatar > .portrait-image {
  position: absolute;
  top: 10%;
  left: 0;
  width: 100%;
  height: auto;
}

.avatar > .portrait-fallback {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  font-size: 1.7rem;
}

.name {
  font-size: 0.92rem;
  font-weight: 700;
  line-height: 1.3;
}

.home-character:hover .name,
.home-character:focus-visible .name {
  text-decoration: underline;
  text-underline-offset: 3px;
}

/* Accent tint, kept in @supports so older Safari (no color-mix) keeps the
   plain fallback above (same approach as CharacterCard). */
@supports (color: color-mix(in srgb, red, red)) {
  .avatar {
    background: linear-gradient(
      180deg,
      color-mix(in srgb, var(--accent) 14%, var(--mix-surface)) 0%,
      color-mix(in srgb, var(--accent) 34%, var(--mix-surface)) 100%
    );
  }
}

/* Sized so all five fit one row on tablets, and three plus two on phones */
@media (max-width: 900px) {
  .home-character {
    --avatar-size: 96px;
    --label-room: 16px;
  }
}

@media (max-width: 640px) {
  .home-character {
    --avatar-size: 76px;
  }

  .name {
    font-size: 0.8rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .avatar {
    transition: none;
  }
}
</style>
