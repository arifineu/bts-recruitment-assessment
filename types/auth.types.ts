export interface LoginPayload {
  email: string
  password: string
}

export interface AuthUser {
  id: number
  email: string
  name: string
  role: string
  avatar?: string | null
}

export interface AuthTokens {
  access_token: string
  refresh_token?: string
}

export interface AuthState {
  token: string | null
  user: AuthUser | null
  status: 'idle' | 'loading' | 'authenticated' | 'error'
  error: string | null
}
