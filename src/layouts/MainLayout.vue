<template>
  <q-layout view="lHh Lpr lFf">
    <q-header elevated class="bg-surface shadow-2">
      <q-toolbar class="q-px-md q-py-sm">
        <ActionButton variant="nav" to="/" class="brand-button q-pt-none q-pb-none">
          <div class="row items-center no-wrap">
            <q-img
              src="https://www.yamanosusume.com/img/character/hinata/thum_hinata_01.jpg"
              style="width: 3.2rem; height: 3.2rem; border-radius: 50%"
              fit="cover"
              no-spinner
              fetchpriority="high"
            />
            <q-toolbar-title shrink class="q-ml-sm brand-title"> KuraueDB </q-toolbar-title>
          </div>
        </ActionButton>

        <q-space />

        <ActionButton
          variant="nav"
          label="Home"
          to="/"
          class="nav-link"
          :class="{ 'is-current': route.path === '/' }"
        />
        <ActionButton
          variant="nav"
          label="Mountains"
          to="/mountains"
          class="nav-link"
          :class="{ 'is-current': route.path.startsWith('/mountains') }"
        />
        <ActionButton
          variant="nav"
          label="Characters"
          to="/characters"
          class="nav-link"
          :class="{ 'is-current': route.path.startsWith('/characters') }"
        />
      </q-toolbar>
    </q-header>

    <q-page-container class="page-shell">
      <router-view v-slot="{ Component, route: viewRoute }">
        <transition name="page" mode="out-in" @enter="notifyPageSwapped">
          <component :is="Component" :key="viewRoute.path" />
        </transition>
      </router-view>
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { useRoute } from 'vue-router'
import ActionButton from '../components/ActionButton.vue'
import { notifyPageSwapped } from '../router/page-transition'

const route = useRoute()
</script>

<style scoped>
.bg-surface {
  background: rgba(16, 20, 24, 0.94);
  backdrop-filter: blur(12px);
}

.brand-button {
  color: #f5f7ff !important;
  padding-inline: 0.4rem;
}

.brand-title {
  color: #f5f7ff;
  font-size: 1.15rem;
  font-weight: 700;
  letter-spacing: 0.04em;
}

.q-toolbar {
  min-height: 72px;
}

.page-shell {
  position: relative;
  overflow-x: clip;
}

/* Active-route indicator: a short underline that grows in */
.nav-link {
  position: relative;
}

.nav-link::after {
  position: absolute;
  right: 0.75rem;
  bottom: 5px;
  left: 0.75rem;
  height: 2px;
  border-radius: 2px;
  background: #e6d39e;
  content: '';
  transform: scaleX(0);
  transform-origin: center;
  transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
}

.nav-link.is-current::after {
  transform: scaleX(1);
}

/* Page transition: quick fade-up out, softer settle in */
.page-enter-active {
  transition:
    opacity 0.34s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.42s cubic-bezier(0.22, 1, 0.36, 1);
}

.page-leave-active {
  transition:
    opacity 0.16s ease-in,
    transform 0.16s ease-in;
}

.page-enter-from {
  opacity: 0;
  transform: translateY(14px);
}

.page-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

/* Three nav links don't fit beside the wordmark on phones: keep the avatar only */
@media (max-width: 520px) {
  .q-toolbar {
    padding-inline: 8px;
  }

  .brand-title {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
  }

  .nav-link {
    padding-inline: 0.55rem;
    font-size: 0.9rem;
  }

  .nav-link::after {
    right: 0.55rem;
    left: 0.55rem;
  }
}
</style>
