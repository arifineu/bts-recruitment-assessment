<template>
  <div>
    <div v-if="label || $slots['label-suffix']" class="flex items-center justify-between">
      <label v-if="label" :for="id" class="label">
        {{ label }}
        <span v-if="required" class="text-red-500" aria-hidden="true">*</span>
        <span v-if="required" class="sr-only">(required)</span>
      </label>
      <slot name="label-suffix" />
    </div>

    <div ref="rootRef" class="relative mt-1.5">
      <input
        :id="id"
        ref="inputRef"
        type="text"
        class="input"
        :value="query"
        :placeholder="placeholder"
        :disabled="disabled"
        autocomplete="off"
        role="combobox"
        aria-autocomplete="list"
        :aria-expanded="open"
        aria-controls="combobox-list"
        @focus="onFocus"
        @input="onInput"
        @keydown.down.prevent="onArrow(1)"
        @keydown.up.prevent="onArrow(-1)"
        @keydown.enter.prevent="onEnter"
        @keydown.esc="onEsc"
      >
      <span
        v-if="selectedLabel && query === selectedLabel"
        class="pointer-events-none absolute inset-y-0 right-3 flex items-center text-slate-400"
      >
        <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <path d="m5 13 4 4L19 7" />
        </svg>
      </span>

      <ul
        v-if="open"
        id="combobox-list"
        class="absolute z-30 mt-1 max-h-60 w-full overflow-auto rounded-lg bg-white py-1 shadow-lg ring-1 ring-slate-200"
      >
        <li v-if="filtered.length === 0" class="px-3 py-2 text-sm text-slate-500">
          No matches.
        </li>
        <li
          v-for="(opt, idx) in filtered"
          :key="String(opt.value)"
        >
          <button
            type="button"
            class="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm transition"
            :class="
              idx === activeIndex
                ? 'bg-brand-50 text-brand-800'
                : 'text-slate-700 hover:bg-slate-50'
            "
            @mousedown.prevent="select(opt)"
            @mouseenter="activeIndex = idx"
          >
            <span class="truncate">{{ opt.label }}</span>
            <span v-if="String(opt.value) === String(modelValue)" class="text-brand-600">✓</span>
          </button>
        </li>
      </ul>
    </div>

    <p v-if="hint" class="hint">{{ hint }}</p>
    <p v-if="error" class="error-text">{{ error }}</p>
  </div>
</template>

<script setup lang="ts">
interface Option {
  value: string | number
  label: string
}

const props = withDefaults(
  defineProps<{
    modelValue?: string | number | null
    options: Option[]
    label?: string
    placeholder?: string
    disabled?: boolean
    hint?: string
    error?: string | true
    required?: boolean
  }>(),
  { disabled: false, placeholder: 'Select…', required: false },
)

const emit = defineEmits<{
  'update:modelValue': [value: string | number]
  'update:query': [value: string]
}>()

const id = useId()
const rootRef = ref<HTMLElement | null>(null)
const inputRef = ref<HTMLInputElement | null>(null)

const open = ref(false)
const query = ref('')
const activeIndex = ref(-1)

const selectedLabel = computed(() => {
  const match = props.options.find((o) => String(o.value) === String(props.modelValue))
  return match?.label ?? ''
})

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return props.options
  return props.options.filter((o) => o.label.toLowerCase().includes(q))
})

function syncQueryFromModel() {
  query.value = selectedLabel.value
}
watch(() => props.modelValue, syncQueryFromModel, { immediate: true })
watch(() => props.options, syncQueryFromModel, { immediate: true })

function openList() {
  open.value = true
  activeIndex.value = filtered.value.findIndex(
    (o) => String(o.value) === String(props.modelValue),
  )
}
function closeList() {
  open.value = false
}

function onFocus() {
  if (!selectedLabel.value) {
    openList()
    return
  }
  // When a value is already selected, focus should let user search fresh.
  openList()
}

function onInput(e: Event) {
  query.value = (e.target as HTMLInputElement).value
  emit('update:query', query.value)
  if (!open.value) openList()
  activeIndex.value = filtered.value.length ? 0 : -1
}

function onArrow(delta: number) {
  if (!filtered.value.length) return
  if (!open.value) openList()
  const len = filtered.value.length
  const current = activeIndex.value < 0 ? (delta > 0 ? -1 : 0) : activeIndex.value
  activeIndex.value = (current + delta + len) % len
}

function onEnter() {
  if (!open.value || filtered.value.length === 0) return
  const idx = activeIndex.value < 0 ? 0 : activeIndex.value
  const opt = filtered.value[idx]
  if (opt) select(opt)
}

function onEsc() {
  closeList()
  syncQueryFromModel()
}

function select(opt: Option) {
  emit('update:modelValue', opt.value)
  query.value = opt.label
  closeList()
}

// Click outside to close.
function onDocClick(e: MouseEvent) {
  if (!rootRef.value) return
  if (!rootRef.value.contains(e.target as Node)) closeList()
}
onMounted(() => document.addEventListener('mousedown', onDocClick))
onBeforeUnmount(() => document.removeEventListener('mousedown', onDocClick))

defineExpose({ focus: () => inputRef.value?.focus() })
</script>
