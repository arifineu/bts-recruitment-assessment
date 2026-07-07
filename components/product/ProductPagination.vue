<template>
  <nav v-if="totalPages > 1" class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between" aria-label="Pagination">
    <p class="text-sm text-slate-600">
      Page <span class="font-semibold">{{ page }}</span> of {{ totalPages }}
      <span v-if="total >= 0" class="text-slate-400"> · {{ total }} items</span>
    </p>

    <ul class="flex flex-wrap items-center gap-1">
      <li>
        <button
          type="button"
          class="inline-flex h-9 items-center gap-1 rounded-lg px-3 text-sm font-medium text-slate-700 ring-1 ring-inset ring-slate-300 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
          :disabled="page <= 1"
          aria-label="Previous page"
          @click="go(page - 1)"
        >
          <span aria-hidden="true">‹</span>
          <span class="hidden sm:inline">Previous</span>
        </button>
      </li>

      <li v-for="(item, idx) in pages" :key="`${item.type}-${idx}`">
        <span
          v-if="item.type === 'ellipsis'"
          class="inline-flex h-9 min-w-9 items-center justify-center px-2 text-slate-400"
          aria-hidden="true"
        >…</span>
        <button
          v-else
          type="button"
          class="inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-3 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-1 cursor-pointer"
          :class="
            item.page === page
              ? 'bg-brand-600 text-white'
              : 'text-slate-700 ring-1 ring-inset ring-slate-300 hover:bg-slate-50'
          "
          :aria-current="item.page === page ? 'page' : undefined"
          @click="go(item.page!)"
        >{{ item.page }}</button>
      </li>

      <li>
        <button
          type="button"
          class="inline-flex h-9 items-center gap-1 rounded-lg px-3 text-sm font-medium text-slate-700 ring-1 ring-inset ring-slate-300 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
          :disabled="page >= totalPages"
          aria-label="Next page"
          @click="go(page + 1)"
        >
          <span class="hidden sm:inline">Next</span>
          <span aria-hidden="true">›</span>
        </button>
      </li>
    </ul>
  </nav>
</template>

<script setup lang="ts">
const props = defineProps<{ page: number; pageSize: number; total: number }>()
const emit = defineEmits<{ 'update:page': [value: number] }>()

const totalPages = computed(() => Math.max(1, Math.ceil(props.total / props.pageSize)))

type PageItem = { type: 'page'; page: number } | { type: 'ellipsis' }

/**
 * Build a compact page list with leading/trailing ellipses.
 * Pattern: 1 … (page-1) page (page+1) … last
 */
const pages = computed<PageItem[]>(() => {
  const last = totalPages.value
  const current = props.page
  const out: PageItem[] = []
  const add = (p: number) => out.push({ type: 'page', page: p })
  const ellipsis = () => out.push({ type: 'ellipsis' })

  if (last <= 7) {
    for (let i = 1; i <= last; i++) add(i)
    return out
  }

  add(1)
  const start = Math.max(2, current - 1)
  const end = Math.min(last - 1, current + 1)

  if (start > 2) ellipsis()
  for (let i = start; i <= end; i++) add(i)
  if (end < last - 1) ellipsis()

  add(last)
  return out
})

function go(p: number) {
  const clamped = Math.min(Math.max(1, p), totalPages.value)
  if (clamped !== props.page) emit('update:page', clamped)
}
</script>
