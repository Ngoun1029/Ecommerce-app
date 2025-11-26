# E-Commerce Platform Graduation Project Guidebook

## 1. Overview

This project is a full‑stack e-commerce platform featuring:

- A modern Next.js 14+ frontend (App Router) for buyers, sellers, and admin users.
- A Laravel backend API (in `backend-api/`) providing authentication, product management, orders, and user account endpoints.
- Role‑based experiences (buyer, seller, admin) with distinct layouts in `app/(seller)/seller/`, `app/(account)/account/`, and admin components in `app/admin/` & `app/admins/`.

Primary goals: provide a performant product browsing experience (infinite scrolling), streamlined seller product management (soft delete via stock=0), secure authentication, and an accessible checkout flow.

## 2. Key Features

| Domain | Feature                                                                                                                                                                                |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Buyer  | Product listing with infinite scroll (`ProductInfiniteList`), product detail pages, category browsing, cart management (`CartContext`), checkout flow (`app/checkout/page.tsx`). |
| Seller | Dashboard with product CRUD (soft delete implemented by setting `stock = 0`), seller profile (`SellerProfileCard`), order & product search bars.                                   |
| Admin  | User moderation dialogs (`UserBanDialog`, `UserDetailDialog`), image auditing (`broken-image-auditor.tsx`).                                                                      |
| Common | Responsive layout (`layout.tsx`), header variants (`Header`, `SellerHeader`, `HeaderClient`), global styling (`globals.css`).                                                |
| Auth   | Login & signup flows (`app/logins/page.tsx`, `app/signup/page.tsx`), password reset (`forgot-password/page.tsx`).                                                                |
| UX     | Static hero banner (no sliding) via `HomeMainCarouselClient.tsx`, category sidebar & browsing sections.                                                                              |
| API    | Consistent request helpers (`lib/request.ts`), typed DTOs under `types/`.                                                                                                          |

## 3. Technology Stack

Frontend:

Backend:

Tooling:

## 4. Architecture Overview

```
root
├─ app/                # Next.js application (buyers, sellers, account areas)
│  ├─ components/      # Shared and role-specific UI components
│  ├─ (seller)/seller/ # Seller-facing layout & pages
│  ├─ (account)/account/ # Account portal
│  ├─ products/        # Product listing & detail
│  ├─ checkout/        # Checkout page
│  ├─ api/             # Route handlers / edge API stubs (proxying to Laravel)
│  └─ ...
├─ services/           # Client-side service abstractions (API calls)
├─ types/              # Shared TypeScript data contracts
├─ lib/                # Utilities (request wrapper, normalization helpers)
├─ store/              # React contexts
├─ docs/               # Documentation assets (Guidebook, Postman collections)
└─ public/             # Static assets
```

## 4. Architecture Overview

### Data Flow

This repository contains a frontend-only Next.js application built with the App Router. The backend folder is present for reference, but the deliverable for the graduation submission is the frontend. The architecture below describes the frontend structure, data flow, boundaries, and operational considerations.

```
ecommerceNextJs/
├─ app/                     # Next.js App Router (pages, layouts, server & client components)
│  ├─ (seller)/seller/      # Seller area with its own layout and protected pages
│  ├─ (account)/account/    # Account area (profile, settings)
│  ├─ api/                  # Edge API routes (proxies, image proxy, debug routes)
│  ├─ components/           # Reusable UI components (some are client-only)
│  ├─ products/              # Product pages and nested routes
│  └─ ...
├─ services/                # Client-side API wrappers & typed service functions
├─ types/                   # TypeScript data contracts (DTOs)
├─ lib/                     # Utilities (request wrapper, normalization helpers)
├─ store/                   # React contexts (CartContext, UserContext)
├─ public/                  # Static assets
├─ docs/                    # Documentation (this guidebook, video script)
└─ backend-api/ (optional)   # Reference backend (not required to run frontend-only demos)
```

Core principles and components

- Server vs client components: Use server components by default for pages and data fetching to improve performance and SEO. Convert interactive modules to client components (`'use client'`) when they manage state or browser-only APIs (dialogs, forms, Snackbars).
- Layouts and nested routing: Shared layouts (e.g., `app/layout.tsx`, `app/(seller)/seller/layout.tsx`) provide consistent navigation, authenticated contexts, and scoped data fetching.
- Services layer: All API interactions are centralized in `services/`. Services return typed DTOs from `types/` and call `lib/request.ts` for common request behaviors (headers, error handling). Services can target either Next.js internal API routes (`app/api/...`) or external endpoints configured by `NEXT_PUBLIC_API_BASE_URL`.

Frontend-only data flow

1. A page (server component) or a client component triggers a service call from `services/` (e.g., `products.getList()`).
2. The service constructs request parameters and calls the configured endpoint via `lib/request.ts`.
3. Responses are returned as typed DTOs and optionally normalized (e.g., `normalizeSeller.ts`).
4. UI renders the data. For mutating actions, components call service mutators (PUT/POST). These can be implemented with optimistic updates or by invalidating caches (SWR/React Query integrations are straightforward to add).

Client/server boundary notes

- Secrets: Do not place secrets in the frontend; use environment variables only for public configuration (`NEXT_PUBLIC_*`).
- API proxies: `app/api/` routes can be used to protect or normalize requests (for example image proxying), but avoid embedding sensitive logic there if hosting on serverless platforms without secure key management.

Performance & caching

- Image optimization: Use Next/Image for optimized delivery and built-in resizing.
- Caching: Integrate SWR/React Query for client caching and revalidation. Use HTTP cache headers for CDN caching where possible.
- Code splitting: The App Router automatically splits routes; use separate layouts to keep seller/admin bundles isolated.

Development & testing workflow

- Dev: run `npm run dev` to start the Next.js dev server. Swap API targets with `NEXT_PUBLIC_API_BASE_URL` when pointing at local or staging backends.
- Linting & types: run `npm run lint` and `npm run build` to catch issues before commits.
- Tests: add unit tests (React Testing Library + Jest) and optionally E2E tests (Playwright/Cypress) for critical buyer and seller paths.

Deployment (frontend-only)

- Vercel is the recommended host for Next.js App Router apps. Configure environment variables (`NEXT_PUBLIC_API_BASE_URL`, image proxy host) in the Vercel dashboard.
- Alternatively use static export or other hosts (Netlify, Cloudflare Pages) with rewrites to configure API proxies.

Notes about the `backend-api/` folder

- The `backend-api/` directory is included as reference but is not required to run the frontend. For demo purposes you can:
  - Point `NEXT_PUBLIC_API_BASE_URL` to a deployed API,
  - Or run the frontend with mocked API responses (simple JSON server or MSW) for offline demos.

### Soft Delete Strategy (frontend perspective)

Note: there is not yet a dedicated DELETE endpoint implemented in this frontend. The current workflow to remove a product is to call the product update endpoint and set `stock = 0` and `in_stock = false`. The edit/update action is exposed in `services/seller.ts` (or similar) so the behavior is consistent across the UI. This avoids referential issues while a DELETE API is not present.

1. Frontend components call typed service functions in `services/`.
2. Services use `lib/request.ts` to perform HTTP calls against Next.js API routes in `app/api/...`.
3. Next.js API routes proxy or interact with the Laravel backend (or act as edge-proxy for images).
4. Responses are normalized (e.g., `normalizeSeller.ts`) then consumed by UI components.

### Soft Delete Strategy

Note: there is no distinct DELETE endpoint implemented in the current frontend. To effectively "delete" a product, update its `stock` to 0 and set `in_stock` to false through the existing update endpoint. The UI treats those items as removed (hides delete actions, prevents add-to-cart) while keeping the record for historical and referential integrity.

## 5. Installation & Setup

### Prerequisites

- Node.js (>= 18 LTS)
- npm or yarn
- PHP (>= 8.1) & Composer
- A MySQL/PostgreSQL database
- Git

### Environment Variables (Frontend)

Create `.env.local` in root:

```
NEXT_PUBLIC_API_BASE_URL=https://localhost:8000/api
IMAGE_PROXY_BASE_URL=https://... (optional)
```

### Environment Variables (Backend)

In `backend-api/.env`:

```
APP_URL=http://localhost:8000
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=ecommerce
DB_USERNAME=root
DB_PASSWORD=secret
```

Run: `php artisan key:generate`

### Frontend Setup

```bash
cd ecommerceNextJs
npm install   # or yarn install
```

## 6. Running the Project

Frontend (Next.js dev):

```bash
npm run dev
```

## 7. Building & Deployment

Frontend production build:

```bash
npm run build
npm start
```

Deploy options: Vercel (preferred for Next.js). Ensure environment variables configured. Disable experimental features unless supported by platform.

Backend deployment: typical Laravel stack (NGINX + PHP-FPM + MySQL). Steps:

1. Deploy code
2. Run `composer install --no-dev`
3. Set `.env` vars
4. Run `php artisan migrate --force`
5. Cache config: `php artisan config:cache`

## 8. Core Components & Responsibilities

- `HomeMainCarouselClient.tsx`: Static hero banner (removed sliding per requirement)
- `ProductInfiniteList.tsx`: Infinite scrolling logic for product feed
- `ProductCard.tsx`: Individual product summary card
- `ProductList.tsx`: Grid/list aggregator
- `SellerSidebar.tsx`: Seller navigation
- `Header` / `HeaderClient` / `SellerHeader`: Adaptive top navigation
- `AppContainer.tsx`: Layout wrapper logic
- `OrderSearchBar.tsx` & `SearchBarWithSuggestions.tsx`: Search UI patterns
- `ProfileForm.tsx`: Account profile update form

## Buyer pages (detailed)

This section describes the main buyer-facing pages, their routes, the important components used, the data flow, and common edge cases to consider.

- Home (`/`)

  - Components: `HomeHero.tsx`, `HomeMainCarouselClient.tsx`, `BrowseByCategory.tsx`, `ProductInfiniteList.tsx`.
  - Purpose: marketing hero + fast entry into product feed. `ProductInfiniteList` implements cursor pagination / infinite scrolling to load products in chunks.
  - API calls: `services/home.ts` and `services/products.ts` for featured items and paginated lists.
  - Edge cases: empty dataset (show friendly CTA), image load failures (fallback placeholder), slow network (skeleton loaders).
- Product Listing & Category pages (`/products`, `/category/[slug]`)

  - Components: `ProductList.tsx`, `ProductCard.tsx`, `CategorySidebar.tsx`.
  - Purpose: surface products with filters and sorting. Server or client-side filtering can be used; the current implementation favors client-side UI backed by server queries.
  - Data shape: `PublicProduct` DTO (id, title, price, images[], stock, in_stock, sellerId).
  - UX considerations: show stock badges, disable Add to cart for `stock === 0`.
- Product Detail (`/products/[id]`)

  - Components: product gallery (Next/Image), `ProductCard` detail view, reviews (if available), related products carousel.
  - API calls: `/products/{id}` for full product data, `/sellers/{id}` for seller metadata if needed.
  - Validation & errors: 404 handling if product removed (show message); if `in_stock === false` render out-of-stock state and disable checkout actions.
- Cart (`/cart`) and Checkout (`/checkout`)

  - Components: `CartContext` drives cart state; `checkout/page.tsx` handles order creation and validation.
  - Flow: client builds order payload from `CartContext` items -> POST to `/orders` -> on success redirect to order confirmation.
  - Important checks: stock re-validation on checkout (backend must verify availability), address validation, payment-sandbox integration.
- Account pages (`/profile`, `/logins`, `/signup`, `/forgot-password`)

  - Components: `ProfileForm.tsx`, auth pages under `app/logins/` and `app/signup/`.
  - Security: sensitive operations should use server-side validation; prefer HttpOnly cookies for session storage.

Testing & accessibility notes for buyer flows

- Add tests for: infinite scroll pagination (mock fetch), product detail rendering with `stock === 0`, cart add/remove operations.
- Ensure semantic HTML, aria labels for interactive controls (e.g., Add to cart, quantity inputs), and keyboard navigability for carousels and modals.

## Seller pages (detailed)

This section outlines the seller-facing pages including the inventory management flows, product edit lifecycle (soft delete), order management, and typical components you will maintain when extending seller functionality.

- Seller Dashboard (`/seller` or `/(seller)/seller/page.tsx`)

  - Components: `SellerProfileCard.tsx`, `SellerSidebar.tsx`, top-level dashboard widgets (sales summaries, quick actions).
  - Purpose: give sellers a quick overview and jump points to product management and orders.
- Product Management (`/(seller)/seller/products` and variations)

  - Components: `ProductsTable.tsx` (or `ProductInfiniteList` variant for sellers), `ProductForm.tsx` (create/edit), `ProductCard` (preview).
  - Key behaviors:
    - Create / Edit: use `getSellerProductEditClient` to populate the edit form, then `updateProductClientJSON` for saving. Form validation is client-side and backed by server validation.
    - Soft Delete: currently there is no dedicated DELETE endpoint implemented. To "remove" a product in the current frontend, update the product to set `stock = 0` and `in_stock = false` via the edit/update endpoint (PUT). This preserves FK constraints and order history. If a true DELETE endpoint is added later, update the `services/` helper and UI accordingly.
    - Undo: if implemented, capture previous stock values (in-memory or `sessionStorage`) and send a follow-up update to restore values.
  - API calls: `GET /api/sellers/products/{id}/edit` for the edit payload, `PUT /api/sellers/products/{id}` for saves.
  - Permissions: routes under seller layout enforce authorization; backend validates seller ownership on product updates.
  - Edge cases: concurrent edits (detect using last-updated timestamps), partial image uploads (retry, show progress), validation errors returned from API (map to form fields).
- Seller Storefront Preview (`/seller-store/[productId]`)

  - Purpose: preview how an individual product appears to buyers; useful when editing to confirm layout and image cropping.
- Orders & Fulfillment (`/(seller)/seller/orders`)

  - Components: `OrderSearchBar.tsx`, order lists and `OrderDetail` views.
  - Flow: sellers can filter orders, view buyer details, and mark fulfillment status. All status changes POST to the backend; server enforces allowed state transitions.

Testing & operational notes for seller flows

- Test edit flows including image upload/replace and large payloads.
- Test soft-delete and undo flows to ensure catalog and ordering are consistent.
- Monitor audit logs (if available) for product updates to assist support and debugging.

## 9. Services Layer (`services/`)

Abstracts fetching and mutation logic: e.g., `products.ts`, `seller.ts`, `auth.ts`. Each service exports typed functions returning domain DTOs. Centralizes error handling and token injection (if implemented).

## 10. API Highlights (Representative)

| Endpoint (Laravel)         | Method   | Purpose                                                      |
| -------------------------- | -------- | ------------------------------------------------------------ |
| `/login`                 | POST     | Authenticate user & issue token/session                      |
| `/products`              | GET      | Public product listing (supports pagination/infinite scroll) |
| `/products/{id}`         | GET      | Product detail                                               |
| `/sellers/products/{id}` | PUT      | Update seller product (used for soft delete:`stock=0`)     |
| `/cart`                  | GET/POST | Manage cart (if implemented on backend)                      |
| `/orders`                | POST     | Create order (checkout)                                      |
| `/me`                    | GET      | Authenticated user profile                                   |

(Exact path mapping may differ; refer to `app/api/` and Laravel `routes/api.php` for definitive list.)

## 11. Data Models (TypeScript Examples)

Located in `types/`:

- `Product.ts` / `PublicProduct.ts`: Product shape (id, title, price, images, stock)
- `Seller.ts`: Seller profile details
- `User.ts`: Authenticated user
- `Order.ts`, `OrderCreate.ts`: Order data & creation contract

## 12. State Management

React Contexts:

- `CartContext.tsx` for cart items & operations
- `UserContext.tsx` for authentication state and user info

## 13. Styling & UI

- MUI theme provider in `MuiProvider.tsx`
- Global CSS in `globals.css` for base resets & custom variables
- Emotion cache creation via `createEmotionCache.ts` for consistent SSR style injection

## 14. Testing Strategy

Backend: PHPUnit tests in `backend-api/tests/`.
Frontend: (Can be extended) Suggest adding React Testing Library + Jest for critical components (e.g., ProductInfiniteList, Cart operations).

## 15. Security Considerations

- Sanitize user input before passing to backend (MUI/React handles escaping in DOM)
- Use HTTPS in production (configure `APP_URL` and Next.js base URL)
- Implement rate limiting / CSRF on Laravel side for state-changing endpoints
- Store JWT/session tokens securely (HttpOnly cookies recommended)

## 16. Performance Considerations

- Infinite scroll reduces page navigation overhead
- Image optimization via Next/Image
- Code splitting by route segments (`app/` folder) automatically handled by Next.js

## 17. Known Limitations

- Soft delete logic relies on `stock=0`; no dedicated `is_archived` flag (could add for clarity)
- Limited frontend test coverage
- Undo mechanism for soft delete (if reintroduced) currently local only; not persisted server-side
- External image proxy failures (403/404) may appear if remote storage credentials are absent

## 18. Future Improvements

- Add server-side archiving flag & search filters (e.g., show/hide archived products)
- Implement robust frontend testing suite
- Add internationalization (i18n) for multi-language support
- Integrate payment gateway (Stripe) for real checkout payments
- Add accessibility audits & keyboard navigation enhancements

## 19. How to Contribute / Extend

1. Fork and clone repository
2. Create feature branch: `git checkout -b feature/my-improvement`
3. Make changes; update or add types & services for new endpoints
4. Run lint/build: `npm run lint`, `npm run build`
5. Commit and open pull request with description & screenshots

---

**Author:** Chea Sokluy
**Date:** 2025-11-21
**Version:** 1.0
