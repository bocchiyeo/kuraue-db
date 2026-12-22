<template>
  <!-- Required wherever the official character art is shown -->
  <p class="art-credit">
    Character art:
    <a href="https://yamanosusume-ns.com/chara/index.html" target="_blank" rel="noreferrer"
      >official <em>Yama no Susume Next Summit</em> website</a
    >, used for fan reference. Copyright
    <span lang="ja"
      >©しろ／アース・スター エンターテイメント／『ヤマノススメ Next Summit』製作委員会</span
    >.
  </p>
</template>

<style scoped>
/* Spacing is left to the page that places the credit */
.art-credit {
  color: var(--text-muted);
  font-size: 0.72rem;
  line-height: 1.6;
}

.art-credit a {
  color: inherit;
  text-underline-offset: 3px;
}

.art-credit a:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
  border-radius: 2px;
}
</style>
