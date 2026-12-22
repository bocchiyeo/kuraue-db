<template>
  <router-link :to="`/mountains/${mountain.slug}`" class="compact-mountain-card">
    <span class="thumb" aria-hidden="true">
      <img
        v-if="showImage"
        ref="imageEl"
        class="thumb-image"
        :class="{ 'is-loaded': imageLoaded }"
        :src="mountain.image"
        alt=""
        width="84"
        height="72"
        loading="lazy"
        decoding="async"
        @load="imageLoaded = true"
        @error="imageFailed = true"
      />
      <span v-else class="thumb-fallback">
        <q-icon name="landscape" size="22px" />
      </span>
    </span>

    <span class="card-copy">
      <span class="mountain-name">{{ mountain.name }}</span>
      <span class="mountain-meta">{{ mountain.elevation }} · {{ mountain.region }}</span>
    </span>

    <q-icon name="arrow_forward" size="16px" class="card-arrow" aria-hidden="true" />
  </router-link>
</template>

<script setup>
// Compact horizontal mountain card used on character pages so long climb logs
// stay scannable. Syncs from img.complete to avoid leaving cached thumbnails
// stuck at opacity: 0 on navigation or Safari/WebKit reloads.
import { computed, nextTick, onMounted, ref, watch } from 'vue'

const props = defineProps({
  mountain: {
    type: Object,
    required: true,
  },
})

const imageEl = ref(null)
const imageLoaded = ref(false)
const imageFailed = ref(false)
const showImage = computed(() => Boolean(props.mountain.image) && !imageFailed.value)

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
  () => props.mountain.image,
  async () => {
    imageLoaded.value = false
    imageFailed.value = false
    await nextTick()
    syncImageState()
  },
)
</script>

<style scoped>
.compact-mountain-card {
  display: flex;
  min-width: 0;
  height: 100%;
  align-items: center;
  gap: 14px;
  padding: 10px 14px 10px 10px;
  border: 1px solid var(--border-subtle);
  border-radius: 16px;
  background: var(--bg-surface);
  box-shadow: var(--shadow-sm);
  color: inherit;
  text-decoration: none;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease,
    border-color 0.2s ease;
}

.compact-mountain-card:hover,
.compact-mountain-card:focus-visible {
  transform: translateY(-2px);
  border-color: var(--border-default);
  box-shadow: var(--shadow-lg);
}

.compact-mountain-card:focus-visible {
  outline: 3px solid var(--focus-ring);
  outline-offset: 3px;
}

.thumb {
  position: relative;
  display: block;
  width: 84px;
  height: 72px;
  flex: 0 0 auto;
  overflow: hidden;
  border-radius: 11px;
  background: linear-gradient(
    135deg,
    var(--bg-media-placeholder) 0%,
    var(--bg-media-placeholder-end) 100%
  );
}

.thumb-image {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0;
  transition:
    opacity 0.45s ease,
    transform 0.5s var(--ease-out-soft);
}

.thumb-image.is-loaded {
  opacity: 1;
}

.compact-mountain-card:hover .thumb-image.is-loaded,
.compact-mountain-card:focus-visible .thumb-image.is-loaded {
  transform: scale(1.05);
}

.thumb-fallback {
  display: grid;
  width: 100%;
  height: 100%;
  place-items: center;
  color: var(--text-eyebrow);
}

.card-copy {
  display: flex;
  min-width: 0;
  flex: 1 1 auto;
  flex-direction: column;
  gap: 3px;
}

.mountain-name {
  color: var(--text-heading);
  font-size: 0.96rem;
  font-weight: 700;
  line-height: 1.25;
  overflow-wrap: break-word;
}

.mountain-meta {
  color: var(--text-secondary);
  font-size: 0.78rem;
  line-height: 1.35;
  overflow-wrap: break-word;
}

.card-arrow {
  flex: 0 0 auto;
  color: var(--text-secondary);
  transition:
    transform 0.2s ease,
    color 0.2s ease;
}

.compact-mountain-card:hover .card-arrow,
.compact-mountain-card:focus-visible .card-arrow {
  transform: translateX(3px);
  color: var(--text-heading);
}

@media (max-width: 520px) {
  .compact-mountain-card {
    gap: 12px;
  }

  .thumb {
    width: 72px;
    height: 64px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .compact-mountain-card,
  .thumb-image,
  .card-arrow {
    transition: none;
  }
}
</style>
