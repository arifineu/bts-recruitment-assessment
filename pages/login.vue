<template>
  <div class="mx-auto flex max-w-md flex-col gap-6 py-6">
    <div class="text-center">
      <h1 class="text-2xl font-bold tracking-tight">Sign in</h1>
      <p class="mt-1 text-sm text-slate-600">Access your BTS Store account to manage products.</p>
    </div>

    <div class="card p-6">
      <LoginForm @success="onSuccess" />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { AuthUser } from '~/types/auth.types'
import LoginForm from '~/components/auth/LoginForm.vue'

const route = useRoute()
const auth = useAuthStore()

onMounted(() => auth.init())

function onSuccess(_user: AuthUser) {
  const redirect = (route.query.redirect as string) || '/'
  navigateTo(redirect)
}

definePageMeta({ layout: 'default' })
useHead({ title: 'Sign in · BTS Store' })
</script>
