<template>
  <div class="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
    <p class="text-7xl font-bold text-brand-600">{{ error?.statusCode || 500 }}</p>
    <h1 class="text-2xl font-semibold">Something went wrong</h1>
    <p class="max-w-md text-slate-600">{{ error?.message || 'Unexpected error.' }}</p>
    <button class="btn-primary" @click="handleError">Back to home</button>
  </div>
</template>

<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()

function handleError() {
  clearError({ redirect: '/' })
}
</script>
