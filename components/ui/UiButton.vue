<template>
  <button :type="type" :disabled="disabled" :class="variantClass" class="btn">
    <UiSpinner v-if="loading" class="h-4 w-4" />
    <slot />
  </button>
</template>

<script setup lang="ts">
type Variant = 'primary' | 'secondary' | 'ghost'

const props = withDefaults(
  defineProps<{
    type?: 'button' | 'submit' | 'reset'
    variant?: Variant
    disabled?: boolean
    loading?: boolean
  }>(),
  { type: 'button', variant: 'primary', disabled: false, loading: false },
)

const variantClass = computed(() => {
  switch (props.variant) {
    case 'secondary':
      return 'btn-secondary'
    case 'ghost':
      return 'btn-ghost'
    default:
      return 'btn-primary'
  }
})
</script>
