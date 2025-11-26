# ecommerceNextJs

This project uses Next.js App Router with a modular, Bonik-inspired structure and short path aliases for clean imports.

## Structure

- app/
  - components/
    - common/ (shared UI like Header, SectionHeader, SearchBar)
    - home/ (homepage components)
      - sections/ (FlashDeals, BrowseByCategory, BestSellingProducts, ExploreProducts, NewArrivals, PromoJumbotron, FeaturesRow)
      - HomeHero, HomeProductSection, ProductRowScrollerClient, AddToCartButton
    - product/ (ProductCard, ProductList)
    - checkout/ (AddressForm, OrderSummary)
  - hooks/ (e.g., useMe)
  - lib/ (request helper)
  - store/ (CartContext)
  - api/ (route handlers like /api/login, /api/me)
  - products/, profile/, checkout/ (pages)
- services/ (auth, home, products, categories, buyer)
- types/ (Product, Category, CartItem, User)
- public/ (assets)
- vendor/ (excluded from TS/ESLint)

## Path Aliases

Defined in `tsconfig.json`:

- `@/*` → `./*`
- `@/components/*` → `app/components/*`
- `@/lib/*` → `app/lib/*`
- `@/store/*` → `app/store/*`
- `@/services/*` → `services/*`
- `@/types/*` → `types/*`
- `@/hooks/*` → `app/hooks/*`

## Barrel imports

- Home: `import { HomeContent, FlashDeals } from '@/components/home'`
- Product: `import { ProductList } from '@/components/product'`
- Checkout: `import { AddressForm, OrderSummary } from '@/components/checkout'`

## Dev hints

- API base URL: set `API_BASE_URL` or `NEXT_PUBLIC_BASE_URL` (should end with `/api`).
- Request helper: `app/lib/request.ts` supports ISR via `revalidate` and defaults to `no-store` when not provided.
- Auth: `/api/login` sets an httpOnly `access_token`; `/api/me` returns 401 for unauthenticated state. The `/profile` page uses `cookies` so it will be dynamic (expected).

## Environment setup

1. Copy `.env.example` to `.env.local` and fill in `API_BASE_URL` with the fully qualified backend endpoint (for example `https://api.example.com/v1`). Avoid a trailing slash.
2. If you need to expose the base URL to browser-side code, also set `NEXT_PUBLIC_BASE_URL`.
3. When deploying on Vercel, add the same variables under **Project Settings → Environment Variables**, trigger a redeploy, and confirm the “Login service unavailable” message disappears.
4. For local development, restart `yarn dev` after editing the `.env.local` file so the new values load.

## Demo data seeding

Seed a curated set of demo products (with royalty-free Unsplash imagery) directly into your backend via the seller API:

1. Ensure the environment variables below are present in `.env.local` (values are not committed):
   - `API_BASE_URL`
   - `SEED_SELLER_EMAIL`
   - `SEED_SELLER_PASSWORD`
2. The seller credentials must belong to an account allowed to create products.
3. Run the seeder:

```bash
yarn seed:products
```

The script logs each product creation; failures (for example missing categories) are reported inline so you can adjust the data array in `scripts/seed-demo-products.mjs`.

## Run

- Dev: `npm run dev`
- Build: `npm run build`
- Start: `npm run start`
