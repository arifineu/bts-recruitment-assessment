<template>
  <div>
    <label v-if="label" :for="id" class="label">
      {{ label }}
      <span v-if="required" class="text-red-500" aria-hidden="true">*</span>
      <span v-if="required" class="sr-only">(required)</span>
    </label>
    <textarea
      :id="id"
      :value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :rows="rows"
      class="input mt-1.5"
      @input="onInput"
    />
    <p v-if="hint" class="hint">{{ hint }}</p>
    <p v-if="error" class="error-text">{{ error }}</p>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    modelValue?: string | null
    label?: string
    placeholder?: string
    disabled?: boolean
    rows?: number
    hint?: string
    error?: string | true
    required?: boolean
  }>(),
  { rows: 4, disabled: false, required: false },
)

const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

const id = useId()

function onInput(e: Event) {
  emit('update:modelValue', (e.target as HTMLTextAreaElement).value)
}
</script>
