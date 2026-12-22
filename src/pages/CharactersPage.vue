<template>
  <q-page class="characters-page">
    <div class="page-content">
      <div class="section-heading">
        <p class="eyebrow">Yama no Susume · {{ characters.length }} climbers</p>
        <h1>Meet the climbers</h1>
        <p class="lede">
          The friends behind every summit in the archive, from first nervous steps to big alpine
          days. Pick a climber to read their story.
        </p>
      </div>

      <div class="characters-grid">
        <CharacterCard
          v-for="(character, index) in characters"
          :key="character.slug"
          class="reveal"
          :style="{ '--i': index }"
          :character="character"
        />
      </div>

      <CharacterArtCredit class="art-credit" />
    </div>
  </q-page>
</template>

<script setup>
import CharacterArtCredit from '../components/CharacterArtCredit.vue'
import CharacterCard from '../components/CharacterCard.vue'
import characters from '../data/characters'
</script>

<style scoped>
.characters-page {
  background: var(--bg-page);
  color: var(--text-body);
}

.page-content {
  max-width: 1180px;
  margin: 0 auto;
  padding: 40px 32px 76px;
}

.section-heading {
  max-width: 640px;
  margin-bottom: 30px;
}

.eyebrow {
  margin: 0 0 12px;
  color: var(--text-eyebrow);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.17em;
  text-transform: uppercase;
}

.section-heading h1 {
  margin: 0;
  color: var(--text-heading);
  font-size: clamp(2rem, 4vw, 3rem);
  letter-spacing: -0.045em;
  line-height: 1.13;
}

.lede {
  margin: 14px 0 0;
  color: var(--text-secondary);
  font-size: 1rem;
  line-height: 1.7;
}

/* Flex rather than grid so a short last row sits centred under the others */
.characters-grid {
  --columns: 5;
  --gap: 22px;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--gap);
}

.characters-grid > * {
  flex: 0 0 calc((100% - (var(--columns) - 1) * var(--gap) - 1px) / var(--columns));
  min-width: 0;
}

.art-credit {
  margin: 28px 0 0;
}

@media (max-width: 1000px) {
  .characters-grid {
    --columns: 3;
  }
}

@media (max-width: 760px) {
  .page-content {
    padding: 32px 20px 56px;
  }
}

@media (max-width: 600px) {
  .characters-grid {
    --columns: 2;
    --gap: 14px;
  }
}
</style>
