/**
 * Named route middleware that protects routes.
 *
 * Usage: `definePageMeta({ middleware: 'auth' })` on any protected page.
 * Falls back to redirecting unauthenticated users to /login with a redirect
 * query so they can return after a successful login.
 */
export default defineNuxtRouteMiddleware((to) => {
  const auth = useAuthStore()
  auth.init()

  if (!auth.isAuthenticated) {
    return navigateTo({
      path: '/login',
      query: { redirect: to.fullPath },
    })
  }
})
