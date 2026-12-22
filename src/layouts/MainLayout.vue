<template>
  <q-layout view="lHh Lpr lFf">
    <q-header class="bg-surface">
      <q-toolbar class="q-px-md q-py-sm">
        <ActionButton variant="nav" to="/" class="brand-button q-pt-none q-pb-none">
          <div class="row items-center no-wrap">
            <q-img
              src="https://www.yamanosusume.com/img/character/hinata/thum_hinata_01.jpg"
              class="brand-avatar"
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
        <button
          type="button"
          class="theme-toggle"
          :aria-label="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
          :title="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
          @click="toggleTheme"
        >
          <q-icon :name="isDark ? 'light_mode' : 'dark_mode'" size="20px" aria-hidden="true" />
        </button>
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
import { useTheme } from '../composables/useTheme'
import { notifyPageSwapped } from '../router/page-transition'

const route = useRoute()
const { isDark, toggleTheme } = useTheme()
</script>

<style scoped>
.bg-surface {
  background: var(--header-bg);
  border-bottom: 1px solid var(--header-border);
  box-shadow: var(--shadow-sm);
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
  background: var(--gold);
  content: '';
  transform: scaleX(0);
  transform-origin: center;
  transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
}

.nav-link.is-current::after {
  transform: scaleX(1);
}

.theme-toggle {
  display: inline-flex;
  width: 42px;
  height: 42px;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  margin-left: 6px;
  padding: 0;
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.06);
  color: #f5f7ff;
  cursor: pointer;
  transition:
    background 0.2s ease,
    border-color 0.2s ease,
    color 0.2s ease,
    transform 0.2s ease;
}

.theme-toggle:hover,
.theme-toggle:focus-visible {
  transform: translateY(-1px);
  border-color: rgba(230, 211, 158, 0.55);
  background: rgba(255, 255, 255, 0.12);
  color: var(--gold);
}

.theme-toggle:focus-visible {
  outline: 2px solid var(--gold);
  outline-offset: 2px;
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
    padding-inline: 0.45rem;
    font-size: 0.86rem;
  }

  .nav-link::after {
    right: 0.45rem;
    left: 0.45rem;
  }

  .theme-toggle {
    width: 40px;
    height: 40px;
    margin-left: 2px;
  }
}

@media (max-width: 400px) {
  .q-toolbar {
    padding-inline: 4px;
  }

  .brand-button {
    padding-inline: 0.25rem;
  }

  .brand-avatar {
    width: 2.25rem !important;
    height: 2.25rem !important;
  }

  .nav-link {
    padding-inline: 0.3rem;
    font-size: 0.78rem;
  }

  .nav-link::after {
    right: 0.3rem;
    left: 0.3rem;
  }

  .theme-toggle {
    width: 38px;
    height: 38px;
    margin-left: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .theme-toggle {
    transition: none;
  }
}
</style>
