type Method = 'GET' | 'POST' | 'PUT' | 'DELETE'

// Reuse Nuxt's built-in `$fetch` option type — avoids an explicit `ofetch` dep.
type RequestOptions = NonNullable<Parameters<typeof $fetch>[1]> & { method?: Method }

/**
 * Thin wrapper around `$fetch` that injects the API base URL and the
 * current auth token. Centralizes request/response handling so components
 * don't have to repeat baseURL + Authorization headers.
 */
export function useApi() {
  const config = useRuntimeConfig()
  const auth = useAuthStore()

  function request<T>(url: string, options: RequestOptions = {}) {
    const headers: Record<string, string> = {
      ...(options.headers as Record<string, string> | undefined),
    }
    if (auth.token) {
      headers['Authorization'] = `Bearer ${auth.token}`
    }

    return $fetch<T>(url, {
      baseURL: config.public.apiBase,
      ...options,
      method: (options.method ?? 'GET') as Method,
      headers,
      onResponseError(ctx) {
        const resp = ctx.response
        let message = resp?.statusText || 'Request failed'
        try {
          const body = resp?._data
          if (body?.message) message = String(body.message)
          else if (typeof body === 'string') message = body
        } catch {
          /* ignore */
        }
        const err = new Error(message) as Error & { status?: number }
        err.status = resp?.status
        throw err
      },
    })
  }

  return {
    get: <T>(url: string, options?: RequestOptions) => request<T>(url, { ...options, method: 'GET' }),
    post: <T>(url: string, body?: unknown, options?: RequestOptions) =>
      request<T>(url, { ...options, method: 'POST', body: body as Record<string, unknown> | undefined }),
    put: <T>(url: string, body?: unknown, options?: RequestOptions) =>
      request<T>(url, { ...options, method: 'PUT', body: body as Record<string, unknown> | undefined }),
    delete: <T>(url: string, options?: RequestOptions) => request<T>(url, { ...options, method: 'DELETE' }),
  }
}
