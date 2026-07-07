import { defineStore } from 'pinia'

export type ToastKind = 'success' | 'error' | 'info'

export interface Toast {
  id: number
  kind: ToastKind
  title: string
  message?: string
}

let nextId = 1

export const useToastStore = defineStore('toast', {
  state: () => ({
    items: [] as Toast[],
  }),
  actions: {
    push(kind: ToastKind, title: string, message?: string, timeoutMs = 4000) {
      const id = nextId++
      this.items.push({ id, kind, title, message })
      if (timeoutMs > 0) {
        setTimeout(() => this.dismiss(id), timeoutMs)
      }
      return id
    },
    success(title: string, message?: string) {
      return this.push('success', title, message)
    },
    error(title: string, message?: string) {
      return this.push('error', title, message, 6000)
    },
    info(title: string, message?: string) {
      return this.push('info', title, message)
    },
    dismiss(id: number) {
      this.items = this.items.filter((t) => t.id !== id)
    },
  },
})

export function useToast() {
  const store = useToastStore()
  return {
    success: store.success.bind(store),
    error: store.error.bind(store),
    info: store.info.bind(store),
    dismiss: store.dismiss.bind(store),
  }
}
