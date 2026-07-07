# BTS Store — Product Management (BTS.id Frontend Recruitment Test)

A small product-management frontend built with **Nuxt 3 + TypeScript + TailwindCSS + Pinia**,
consuming the Platzi Fake Store API. Includes auth, searchable & paginated product listing,
and a protected "add product" form. Runs via Docker.

## Stack

- **Nuxt 3** (Vue 3 + Composition API, SSR)
- **TypeScript** (strict)
- **TailwindCSS** (via `@nuxtjs/tailwindcss`)
- **Pinia** (`@pinia/nuxt`) for state, persisted to `localStorage` for auth
- **VeeValidate + Zod** for form validation
- **ofetch / `$fetch`** wrapped in a `useApi` composable
- **Docker + docker-compose** (multi-stage Node build)

## Architecture

```
components/
  auth/LoginForm.vue
  product/ProductCard.vue
  product/ProductList.vue
  product/ProductSearchBar.vue
  product/ProductPagination.vue
  product/ProductForm.vue
  ui/  (Button, Input, Select, Textarea, Spinner, ToastHost)
composables/
  useApi.ts        # $fetch wrapper: baseURL + auth header + error normalization
  useAuth.ts       # /auth/login + /auth/profile
  useProducts.ts   # /products, /categories
  useToast.ts      # toast store + helper
stores/
  auth.store.ts    # token/user, persisted to localStorage
  products.store.ts
middleware/
  auth.ts          # named middleware protecting /products/new
pages/
  login.vue
  index.vue        # product listing
  products/new.vue # protected
types/             # auth.types.ts, product.types.ts
```

## Getting started

### Local dev

```bash
npm install
cp .env.example .env   # optional; defaults are sane
npm run dev
```

App: http://localhost:3000

### Docker

```bash
docker compose up --build
```

App is served on `${PORT:-3000}`. Configure the API base via `NUXT_PUBLIC_API_BASE` (see `.env.example`).

## Environment

| Variable                  | Default                              | Purpose                          |
| ------------------------- | ------------------------------------ | -------------------------------- |
| `NUXT_PUBLIC_API_BASE`    | `https://api.escuelajs.co/api/v1`    | Platzi Fake Store API base URL   |
| `PORT`                    | `3000`                               | Host port mapped from container  |

## Testing the flows

### Login

Use the Platzi Fake Store demo credentials:

- email: `john@mail.com`
- password: `changeme`

Invalid credentials surface a red error message above the submit button (no `alert()`).
Auth state is persisted to `localStorage` under `bts.auth`, so refresh keeps you signed in.

### Add product (protected)

Sign in first, then open `/products/new`. If you hit it unauthenticated, the `auth`
middleware bounces you to `/login?redirect=/products/new` and returns you after success.

The form requires a title (≤150 chars), a positive price, and a category. Categories
are loaded from `GET /categories`. Image URLs are optional and comma-separated. On
success the new product is **prepended to the local Pinia state** so it shows up on
the listing page without a full refetch.

## Explicit assumptions (per spec)

1. **Auth shape.** The Platzi Fake Store API authenticates with `email`/`password`
   against `POST /auth/login`, not `username`/`password`. The login form therefore
   collects an **email**, not a username. No client-side mocking is performed — the
   app calls the real endpoint. If you want to swap in a mock, replace `useAuth().login`.
2. **Pagination.** Server-driven via `offset`/`limit` query params (the Platzi API
   supports them, plus a `title` filter for search). The API does not return a total
   count, so `total` is inferred from page fullness (visible in `pages/index.vue`).
   This keeps search/pagination server-side and avoids loading the entire catalog.
3. **Images.** The form accepts a **comma-separated list of image URLs** (matching
   the API's `images: string[]` shape). No file uploads. If omitted, a placeholder
   image URL is sent so the new card renders something useful.

## Notes & trade-offs

- **SSR.** Nuxt runs in SSR mode in Docker. Auth state lives in `localStorage`, so the
  middleware initializes from client storage after hydration; protected routes
  guard against flashing content on direct navigation.
- **Validation.** VeeValidate + Zod was chosen for type-safe schemas that compose well.
- **Loading/error/empty states** are explicit in `ProductList` (skeleton grid on
  loading, retry button on error, friendly "no results" on empty).
- **Toasts** are rendered through a `ToastHost` + Pinia store; no `alert()` anywhere.

## Scripts

| Script              | Description                       |
| ------------------- | --------------------------------- |
| `npm run dev`       | Start dev server                  |
| `npm run build`     | Build for production (`.output/`) |
| `npm run preview`   | Preview the production build      |
| `npm run typecheck` | TypeScript type check             |
