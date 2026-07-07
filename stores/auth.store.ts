import { defineStore } from 'pinia'
import type { AuthUser, LoginPayload } from '~/types/auth.types'

const TOKEN_COOKIE = 'bts.token'
const USER_COOKIE = 'bts.user'
const COOKIE_MAX_AGE = 60 * 60 * 24 * 7 // 1 week

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: null as string | null,
    user: null as AuthUser | null,
    status: 'idle' as 'idle' | 'loading' | 'authenticated' | 'error',
    error: null as string | null,
    initialized: false,
  }),

  getters: {
    isAuthenticated: (state) => !!state.token,
  },

  actions: {
    /**
     * Hydrate auth state from cookies. `useCookie` is SSR-aware so the
     * middleware can read the token on the initial server render too —
     * which is what fixes the refresh-redirect on protected routes.
     */
    init() {
      if (this.initialized) return
      const tokenCookie = useCookie<string | null>(TOKEN_COOKIE, { maxAge: COOKIE_MAX_AGE, sameSite: 'lax' })
      const userCookie = useCookie<AuthUser | null>(USER_COOKIE, { maxAge: COOKIE_MAX_AGE, sameSite: 'lax' })
      this.token = tokenCookie.value ?? null
      this.user = userCookie.value ?? null
      this.status = this.token ? 'authenticated' : 'idle'
      this.initialized = true
    },

    setSession(token: string, user: AuthUser) {
      this.token = token
      this.user = user
      this.status = 'authenticated'
      this.error = null
      this.persist()
    },

    async login(payload: LoginPayload) {
      this.status = 'loading'
      this.error = null
      const { login } = useAuth()
      try {
        const { token, user } = await login(payload)
        this.setSession(token, user)
        return user
      } catch (e) {
        this.status = 'error'
        this.error = e instanceof Error ? e.message : 'Login failed'
        throw e
      }
    },

    logout() {
      this.token = null
      this.user = null
      this.status = 'idle'
      this.error = null
      if (import.meta.client) {
        // Best-effort clear of any legacy localStorage data from earlier versions.
        try {
          window.localStorage.removeItem('bts.auth')
        } catch {
          /* ignore */
        }
      }
      const tokenCookie = useCookie(TOKEN_COOKIE, { maxAge: COOKIE_MAX_AGE })
      const userCookie = useCookie(USER_COOKIE, { maxAge: COOKIE_MAX_AGE })
      tokenCookie.value = null
      userCookie.value = null
    },

    persist() {
      const tokenCookie = useCookie<string | null>(TOKEN_COOKIE, { maxAge: COOKIE_MAX_AGE, sameSite: 'lax' })
      const userCookie = useCookie<AuthUser | null>(USER_COOKIE, { maxAge: COOKIE_MAX_AGE, sameSite: 'lax' })
      tokenCookie.value = this.token
      userCookie.value = this.user
    },
  },
})
