<template>
  <div class="filter-select-wrap" :class="{ 'has-selection': modelValue.length > 0 }">
    <q-select
      class="filter-select"
      :model-value="modelValue"
      :options="options"
      multiple
      emit-value
      map-options
      behavior="menu"
      borderless
      popup-no-route-dismiss
      :display-value="displayValue"
      :aria-label="label"
      popup-content-class="filter-select-menu"
      :menu-offset="[0, 6]"
      dropdown-icon="expand_more"
      @update:model-value="onUpdate"
    >
      <template v-if="icon" #prepend>
        <q-icon :name="icon" size="20px" class="filter-select-icon" aria-hidden="true" />
      </template>

      <template v-if="menuHint" #before-options>
        <div class="filter-select-menu-hint">{{ menuHint }}</div>
      </template>

      <template #option="{ itemProps, opt, selected }">
        <q-item
          v-bind="itemProps"
          class="filter-select-option"
          :class="{ 'is-selected': selected }"
        >
          <q-item-section side class="filter-option-check-section">
            <q-checkbox
              :model-value="selected"
              :tabindex="-1"
              aria-hidden="true"
              class="filter-option-checkbox"
            />
          </q-item-section>
          <q-item-section v-if="opt.accent" avatar class="filter-option-avatar-section">
            <span class="filter-option-avatar" :style="{ '--accent': opt.accent }">
              <CharacterPortrait v-if="opt.character" :character="opt.character" />
              <span v-else class="filter-option-dot" aria-hidden="true" />
            </span>
          </q-item-section>
          <q-item-section>
            <q-item-label class="filter-option-label">{{ opt.label }}</q-item-label>
          </q-item-section>
        </q-item>
      </template>
    </q-select>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import CharacterPortrait from './CharacterPortrait.vue'

const props = defineProps({
  modelValue: {
    type: Array,
    default: () => [],
  },
  options: {
    type: Array,
    required: true,
  },
  label: {
    type: String,
    required: true,
  },
  allLabel: {
    type: String,
    required: true,
  },
  icon: {
    type: String,
    default: '',
  },
  menuHint: {
    type: String,
    default: '',
  },
  multiSuffix: {
    type: String,
    default: 'selected',
  },
})

const emit = defineEmits(['update:modelValue'])

const optionLabels = computed(
  () => new Map(props.options.map((option) => [option.value, option.label])),
)

const displayValue = computed(() => {
  const count = props.modelValue.length
  if (count === 0) return props.allLabel
  if (count === 1) {
    const value = props.modelValue[0]
    return optionLabels.value.get(value) || value
  }
  return `${count} ${props.multiSuffix}`
})

const onUpdate = (value) => {
  emit('update:modelValue', Array.isArray(value) ? value : [])
}
</script>

<style scoped>
.filter-select-wrap {
  min-width: 0;
  border: 1px solid var(--border-default);
  border-radius: 14px;
  background: var(--bg-surface-input);
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease;
}

.filter-select-wrap.has-selection {
  border-color: var(--border-strong);
}

.filter-select-wrap:hover {
  border-color: var(--border-strong);
}

.filter-select-wrap:focus-within {
  border-color: var(--focus-ring);
  box-shadow: 0 0 0 3px var(--focus-glow);
}

.filter-select :deep(.q-field__control) {
  min-height: 48px;
  height: 48px;
  padding: 0 12px 0 14px;
  color: var(--text-heading);
}

.filter-select :deep(.q-field__prepend) {
  height: 48px;
  padding-right: 10px;
}

.filter-select-icon {
  color: var(--text-muted);
}

.filter-select-wrap.has-selection .filter-select-icon {
  color: var(--text-accent);
}

.filter-select :deep(.q-field__native) {
  min-height: 48px;
  padding: 0;
  color: var(--text-heading);
  font-size: 0.94rem;
  font-weight: 500;
  line-height: 1.2;
}

.filter-select :deep(.q-field__native > span) {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.filter-select :deep(.q-field__append) {
  height: 48px;
  padding-left: 6px;
  color: var(--text-muted);
}

.filter-select :deep(.q-select__dropdown-icon) {
  font-size: 20px;
  color: var(--text-muted);
}

/* iOS Safari zooms into form fields under 16px on focus (portrait & landscape) */
@media (max-width: 960px), (hover: none) and (pointer: coarse) {
  .filter-select :deep(.q-field__native),
  .filter-select :deep(.q-select__focus-target),
  .filter-select :deep(input) {
    font-size: 16px;
  }
}

@media (max-width: 640px) {
  .filter-select :deep(.q-field__control),
  .filter-select :deep(.q-field__prepend),
  .filter-select :deep(.q-field__native),
  .filter-select :deep(.q-field__append) {
    min-height: 46px;
    height: 46px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .filter-select-wrap {
    transition: none;
  }
}
</style>

<style>
/* QMenu is teleported outside the component tree, so popup rules must be global. */
.q-menu.filter-select-menu,
body.body--dark .q-menu.filter-select-menu {
  padding: 6px;
  border: 1px solid var(--border-default);
  border-radius: 14px;
  background: var(--bg-surface);
  box-shadow: var(--shadow-md);
  color: var(--text-heading);
}

.filter-select-menu .filter-select-menu-hint {
  padding: 6px 10px 8px;
  margin-bottom: 4px;
  border-bottom: 1px solid var(--border-subtle);
  color: var(--text-muted);
  font-size: 0.78rem;
  font-weight: 600;
  letter-spacing: 0.01em;
  line-height: 1.3;
}

.q-menu.filter-select-menu .q-virtual-scroll__content {
  display: flex;
  flex-direction: column;
}

.filter-select-menu .filter-select-option + .filter-select-option {
  margin-top: 2px;
}

.filter-select-menu .filter-select-option {
  min-height: 42px;
  padding: 6px 10px;
  border-radius: 10px;
  color: var(--text-heading);
  transition: background-color 0.15s ease;
}

.filter-select-menu .filter-select-option:hover,
.filter-select-menu .filter-select-option.q-manual-focusable--focused,
body.body--dark .filter-select-menu .filter-select-option.q-manual-focusable--focused {
  background: var(--bg-surface-hover);
}

.filter-select-menu .filter-select-option.q-manual-focusable--focused,
body.body--dark .filter-select-menu .filter-select-option.q-manual-focusable--focused {
  box-shadow: inset 0 0 0 2px var(--focus-ring);
}

.filter-select-menu .filter-select-option .q-focus-helper {
  display: none;
}

.filter-select-menu .filter-option-check-section {
  min-width: 28px;
  padding-right: 8px;
}

/* Pointer events pass through to q-item so each row click toggles once. */
.filter-select-menu .filter-option-checkbox {
  pointer-events: none;
}

.filter-select-menu .filter-option-checkbox .q-checkbox__inner {
  color: var(--text-muted);
}

.filter-select-menu .filter-option-checkbox .q-checkbox__inner--truthy,
.filter-select-menu .filter-option-checkbox .q-checkbox__inner--indet {
  color: var(--text-accent);
}

.filter-select-menu .filter-option-checkbox .q-checkbox__svg {
  color: var(--text-on-accent);
}

.filter-select-menu .filter-option-checkbox .q-checkbox__bg {
  border-radius: 5px;
}

.filter-select-menu .filter-option-avatar-section {
  min-width: 0;
  padding-right: 10px;
}

.filter-select-menu .filter-option-avatar {
  position: relative;
  display: block;
  width: 22px;
  height: 22px;
  flex: 0 0 auto;
  overflow: hidden;
  border: 1.5px solid var(--accent, var(--text-accent));
  border-radius: 50%;
  background: var(--bg-portrait-start);
}

.filter-select-menu .filter-option-avatar > .portrait-image {
  position: absolute;
  top: 10%;
  left: 0;
  width: 100%;
  height: auto;
}

.filter-select-menu .filter-option-avatar > .portrait-fallback {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  box-shadow: none;
  font-size: 0.52rem;
}

.filter-select-menu .filter-option-dot {
  display: block;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: var(--accent, var(--text-accent));
}

.filter-select-menu .filter-option-label {
  font-size: 0.92rem;
  font-weight: 500;
  color: var(--text-heading);
}

.filter-select-menu .filter-select-option.is-selected .filter-option-label {
  font-weight: 600;
  color: var(--text-heading);
}

@media (prefers-reduced-motion: reduce) {
  .filter-select-menu .filter-select-option {
    transition: none;
  }
}
</style>
