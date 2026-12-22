import { computed, ref } from 'vue'
import { Dark } from 'quasar'

export const STORAGE_KEY = 'kuraue-db-theme'
export const THEME_COLORS = {
  light: '#284f3b',
  dark: '#111915',
}

const storedPreference = ref(null)
const systemDark = ref(false)

let initialized = false

const isDark = computed(() =>
  storedPreference.value ? storedPreference.value === 'dark' : systemDark.value,
)
const theme = computed(() => (isDark.value ? 'dark' : 'light'))

function readStoredPreference() {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    return value === 'light' || value === 'dark' ? value : null
  } catch {
    return null
  }
}

function writeStoredPreference(value) {
  try {
    localStorage.setItem(STORAGE_KEY, value)
  } catch {
    // Ignore storage quota/access errors (e.g. private browsing)
  }
}

function applyTheme(dark) {
  if (typeof document === 'undefined') return
  document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light')
  Dark.set(dark)
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) {
    meta.setAttribute('content', dark ? THEME_COLORS.dark : THEME_COLORS.light)
  }
}

function handleMediaChange(event) {
  systemDark.value = Boolean(event.matches)
  applyTheme(isDark.value)
}

function handleStorageChange(event) {
  if (event.key !== STORAGE_KEY && event.key !== null) return
  storedPreference.value = readStoredPreference()
  applyTheme(isDark.value)
}

export function initTheme() {
  if (initialized || typeof window === 'undefined') return
  initialized = true

  storedPreference.value = readStoredPreference()

  let mediaQuery
  try {
    mediaQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null
  } catch {
    mediaQuery = null
  }
  systemDark.value = Boolean(mediaQuery?.matches)
  applyTheme(isDark.value)

  if (mediaQuery) {
    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleMediaChange)
    } else if (typeof mediaQuery.addListener === 'function') {
      // Safari < 14 fallback
      mediaQuery.addListener(handleMediaChange)
    }
  }

  window.addEventListener('storage', handleStorageChange)
}

function toggleTheme() {
  const next = isDark.value ? 'light' : 'dark'
  storedPreference.value = next
  writeStoredPreference(next)
  applyTheme(next === 'dark')
}

export function useTheme() {
  initTheme()
  return {
    isDark,
    theme,
    toggleTheme,
  }
}
