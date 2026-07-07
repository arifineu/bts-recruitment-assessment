<template>
  <div class="min-h-screen flex flex-col">
    <header class="sticky top-0 z-40 border-b border-slate-200 bg-white/80 backdrop-blur">
      <div class="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <NuxtLink to="/" class="flex items-center gap-2">
          <span class="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white font-bold">
            B
          </span>
          <span class="text-base font-semibold">BTS Store</span>
        </NuxtLink>

        <nav class="flex items-center gap-2 sm:gap-4">
          <NuxtLink to="/" class="hidden sm:inline-block text-sm font-medium text-slate-700 hover:text-brand-700">
            Products
          </NuxtLink>
          <template v-if="auth.isAuthenticated">
            <NuxtLink to="/products/new" class="btn-primary text-sm">New product</NuxtLink>
            <div class="hidden sm:flex items-center gap-2">
              <span class="text-sm text-slate-600">{{ auth.user?.name || 'Account' }}</span>
              <button type="button" class="btn-ghost text-sm" @click="onLogout">Sign out</button>
            </div>
            <button class="sm:hidden btn-ghost text-sm" aria-label="Sign out" @click="onLogout">⎋</button>
          </template>
          <template v-else>
            <NuxtLink to="/login" class="btn-primary text-sm">Sign in</NuxtLink>
          </template>
        </nav>
      </div>
    </header>

    <main class="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
      <slot />
    </main>

    <footer class="border-t border-slate-200 py-6 text-center text-xs text-slate-500">
      BTS.id frontend recruitment test · Nuxt 3 + Tailwind
    </footer>
  </div>
</template>

<script setup lang="ts">
const auth = useAuthStore()
onMounted(() => auth.init())

const { logout } = useAuth()
function onLogout() {
  logout()
}
</script>
