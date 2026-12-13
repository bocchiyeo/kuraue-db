<template>
  <q-page class="characters-page">
    <div class="page-content">
      <div class="section-heading">
        <p class="eyebrow">Yama no Susume · {{ characters.length }} climbers</p>
        <h1>Meet the climbers</h1>
        <p class="lede">
          The friends behind every summit in the archive, from first nervous steps to big alpine
          days.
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

      <p class="art-credit">
        Character art:
        <a href="https://yamanosusume-ns.com/chara/index.html" target="_blank" rel="noreferrer"
          >official <em>Yama no Susume Next Summit</em> website</a
        >, used for fan reference. Copyright
        <span lang="ja"
          >©しろ／アース・スター エンターテイメント／『ヤマノススメ Next Summit』製作委員会</span
        >.
      </p>
    </div>
  </q-page>
</template>

<script setup>
import CharacterCard from '../components/CharacterCard.vue'
import characters from '../data/characters'
</script>

<style scoped>
.characters-page {
  background: #f4efe8;
  color: #25332b;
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
  color: #65806c;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.17em;
  text-transform: uppercase;
}

.section-heading h1 {
  margin: 0;
  color: #1f3d2e;
  font-size: clamp(2rem, 4vw, 3rem);
  letter-spacing: -0.045em;
  line-height: 1.13;
}

.lede {
  margin: 14px 0 0;
  color: #5c6b61;
  font-size: 1rem;
  line-height: 1.7;
}

.characters-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 22px;
}

.art-credit {
  margin: 28px 0 0;
  color: #7c887f;
  font-size: 0.72rem;
  line-height: 1.6;
}

.art-credit a {
  color: inherit;
  text-underline-offset: 3px;
}

@media (max-width: 760px) {
  .page-content {
    padding: 32px 20px 56px;
  }

  .characters-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 18px;
  }
}
</style>
