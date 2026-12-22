<template>
  <img
    v-if="showImage"
    ref="imageEl"
    class="portrait-image"
    :class="{ 'is-loaded': imageLoaded }"
    :src="character.image"
    :alt="alt"
    width="760"
    height="1630"
    :loading="loading"
    :fetchpriority="loading === 'eager' ? 'high' : undefined"
    decoding="async"
    @load="imageLoaded = true"
    @error="imageFailed = true"
  />
  <span v-else class="portrait-fallback" aria-hidden="true">{{ initials }}</span>
</template>

<script setup>
// Official character art, or the character's initials when there is no image
// or the hotlinked file fails to load. The root element is the <img> or the
// fallback <span>, so the parent's scoped styles size and position it; this
// component only owns the load fade-in and the fallback's accent tint.
import { computed, nextTick, onMounted, ref, watch } from 'vue'

const props = defineProps({
  character: {
    type: Object,
    required: true,
  },
  alt: {
    type: String,
    default: '',
  },
  loading: {
    type: String,
    default: 'lazy',
    validator: (value) => ['lazy', 'eager'].includes(value),
  },
})

const imageEl = ref(null)
const imageLoaded = ref(false)
// Hotlinked art can disappear; fall back to the initials rather than an empty panel.
const imageFailed = ref(false)
const showImage = computed(() => Boolean(props.character.image) && !imageFailed.value)

function syncImageState() {
  const img = imageEl.value
  if (!img || !img.complete) return
  if (img.naturalWidth > 0) {
    imageLoaded.value = true
  } else {
    imageFailed.value = true
  }
}

onMounted(syncImageState)

watch(
  () => props.character.image,
  async () => {
    imageLoaded.value = false
    imageFailed.value = false
    await nextTick()
    syncImageState()
  },
)

const initials = computed(() =>
  props.character.name
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2),
)
</script>

<style scoped>
.portrait-image {
  display: block;
  opacity: 0;
  transition: opacity 0.5s ease;
}

.portrait-image.is-loaded {
  opacity: 1;
}

.portrait-fallback {
  display: grid;
  aspect-ratio: 1;
  place-items: center;
  border-radius: 50%;
  background: var(--bg-surface-tint);
  box-shadow: inset 0 0 0 2px var(--accent, var(--text-accent));
  color: var(--text-heading);
  font-weight: 750;
  letter-spacing: 0.02em;
  line-height: 1;
}

/* Accent tints. Kept in @supports so the minifier can't merge away the plain
   fallbacks above, which older Safari (no color-mix) relies on. */
@supports (color: color-mix(in srgb, red, red)) {
  .portrait-fallback {
    background: color-mix(in srgb, var(--accent, var(--text-accent)) 20%, var(--mix-fallback-bg));
    box-shadow: inset 0 0 0 2px
      color-mix(in srgb, var(--accent, var(--text-accent)) 55%, transparent);
    color: color-mix(in srgb, var(--accent, var(--text-accent)) 40%, var(--mix-role-anchor));
  }
}
</style>
