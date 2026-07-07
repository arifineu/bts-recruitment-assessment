import type { AuthUser, LoginPayload } from '~/types/auth.types'

interface LoginResponse {
  access_token: string
  refresh_token?: string
}

/**
 * Auth API layer.
 *
 * Assumption: The Platzi Fake Store API expects `email`/`password` against
 * `POST /auth/login`, not `username`/`password`. The login form accepts an
 * email (typed as such in LoginPayload) — see README for details.
 */
export function useAuth() {
  const api = useApi()

  async function login(payload: LoginPayload): Promise<{ token: string; user: AuthUser }> {
    const tokens = await api.post<LoginResponse>('/auth/login', {
      email: payload.email,
      password: payload.password,
    })
    const token = tokens.access_token
    // Profile is fetched with the freshly issued token; we need to set it
    // temporarily on the store so the request interceptor picks it up.
    const auth = useAuthStore()
    auth.token = token
    try {
      const user = await api.get<AuthUser>('/auth/profile')
      auth.token = null // login() caller will setSession() with the real value
      return { token, user }
    } catch (e) {
      auth.token = null
      throw e
    }
  }

  function logout() {
    const auth = useAuthStore()
    auth.logout()
    navigateTo('/login')
  }

  return { login, logout }
}
