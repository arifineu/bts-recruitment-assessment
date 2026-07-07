<template>
  <form class="space-y-5" novalidate @submit.prevent="onSubmit">
    <UiInput
      id="email"
      v-model="email"
      label="Email"
      type="email"
      placeholder="john@mail.com"
      autocomplete="email"
      :error="errors.email"
    />
    <UiInput
      id="password"
      v-model="password"
      label="Password"
      type="password"
      placeholder="••••••••"
      autocomplete="current-password"
      :error="errors.password"
    />

    <p v-if="serverError" class="error-text">{{ serverError }}</p>

    <p class="hint">
      Hint: use a demo account from the Platzi Fake Store API, e.g.
      <code class="rounded bg-slate-100 px-1">john@mail.com</code> /
      <code class="rounded bg-slate-100 px-1">changeme</code>.
    </p>

    <UiButton type="submit" :loading="loading" class="w-full justify-center">Sign in</UiButton>
  </form>
</template>

<script setup lang="ts">
import { useForm, useField } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import * as z from 'zod'
import type { AuthUser } from '~/types/auth.types'

const emit = defineEmits<{ success: [user: AuthUser] }>()

const auth = useAuthStore()
const toast = useToast()

const schema = toTypedSchema(
  z.object({
    email: z.string().min(1, 'Email is required').email('Enter a valid email'),
    password: z.string().min(1, 'Password is required'),
  }),
)

const { handleSubmit, errors } = useForm({
  validationSchema: schema,
  initialValues: { email: '', password: '' },
})

const { value: email } = useField<string>('email')
const { value: password } = useField<string>('password')

const loading = ref(false)
const serverError = ref<string | null>(null)

const onSubmit = handleSubmit(async (values) => {
  serverError.value = null
  loading.value = true
  try {
    const user = await auth.login({ email: values.email, password: values.password })
    toast.success(`Welcome back, ${user.name || user.email}!`)
    emit('success', user)
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Login failed'
    serverError.value = message
    toast.error('Sign-in failed', message)
  } finally {
    loading.value = false
  }
})
</script>
