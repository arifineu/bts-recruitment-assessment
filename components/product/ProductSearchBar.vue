<template>
  <div class="relative">
    <span class="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400">
      <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="11" cy="11" r="7" />
        <path d="m21 21-4.3-4.3" stroke-linecap="round" />
      </svg>
    </span>
    <input
      :value="modelValue"
      type="search"
      :placeholder="placeholder"
      class="input pl-9"
      @input="onInput"
    />
    <button
      v-if="modelValue"
      type="button"
      class="absolute inset-y-0 right-3 flex items-center text-slate-400 hover:text-slate-600"
      aria-label="Clear search"
      @click="$emit('update:modelValue', '')"
    >
      &times;
    </button>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{ modelValue: string; placeholder?: string }>(),
  { placeholder: 'Search products…' },
)
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

function onInput(e: Event) {
  emit('update:modelValue', (e.target as HTMLInputElement).value)
}
</script>
