<template>
  <main class="not-found-page">
    <div class="not-found-card">
      <p class="eyebrow">404 · Off the trail</p>
      <h1>Oops. Nothing here.</h1>
      <p>The page you're looking for isn't in the journal.</p>
      <ActionButton label="Go Home" to="/" />
    </div>
  </main>
</template>

<script setup>
import ActionButton from '../components/ActionButton.vue'
</script>

<style scoped>
.not-found-page {
  display: flex;
  min-height: 100vh;
  align-items: center;
  justify-content: center;
  padding: 48px 20px;
  background: var(--bg-page);
  color: var(--text-body);
}

.not-found-card {
  max-width: 560px;
  padding: clamp(28px, 5vw, 52px);
  border: 1px solid var(--border-subtle);
  border-radius: 24px;
  background: var(--bg-surface);
  box-shadow: var(--shadow-md);
  text-align: center;
}

.eyebrow {
  margin: 0 0 14px;
  color: var(--text-eyebrow);
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.17em;
  text-transform: uppercase;
}

.not-found-card h1 {
  margin: 0;
  color: var(--text-heading);
  font-size: clamp(2rem, 5vw, 3rem);
  line-height: 1.1;
}

.not-found-card p:not(.eyebrow) {
  margin: 14px 0 24px;
  color: var(--text-muted);
}
</style>
