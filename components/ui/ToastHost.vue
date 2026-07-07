<template>
  <div class="pointer-events-none fixed inset-x-0 top-4 z-50 flex flex-col items-center gap-2 px-4 sm:items-end sm:pr-6">
    <TransitionGroup
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-for="t in store.items"
        :key="t.id"
        class="pointer-events-auto w-full max-w-sm rounded-lg shadow-lg ring-1"
        :class="cardClass(t.kind)"
        role="status"
      >
        <div class="flex items-start gap-3 p-4">
          <div class="mt-0.5">
            <span class="inline-block h-2.5 w-2.5 rounded-full" :class="dotClass(t.kind)" />
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-sm font-semibold text-slate-900">{{ t.title }}</p>
            <p v-if="t.message" class="mt-0.5 text-sm text-slate-600 break-words">{{ t.message }}</p>
          </div>
          <button
            type="button"
            class="text-slate-400 hover:text-slate-600"
            aria-label="Dismiss"
            @click="store.dismiss(t.id)"
          >
            &times;
          </button>
        </div>
      </div>
    </TransitionGroup>
  </div>
</template>

<script setup lang="ts">
import { useToastStore, type ToastKind } from '~/composables/useToast'

const store = useToastStore()

function cardClass(kind: ToastKind) {
  switch (kind) {
    case 'success':
      return 'bg-white ring-emerald-200'
    case 'error':
      return 'bg-white ring-red-200'
    default:
      return 'bg-white ring-slate-200'
  }
}
function dotClass(kind: ToastKind) {
  switch (kind) {
    case 'success':
      return 'bg-emerald-500'
    case 'error':
      return 'bg-red-500'
    default:
      return 'bg-slate-500'
  }
}
</script>
