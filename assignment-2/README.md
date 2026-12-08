# NovaCart — Full-Stack Next.js E-Commerce Web App

A complete full-stack e-commerce platform built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **MongoDB + Mongoose**, **Auth.js (NextAuth v5)**, **Zustand**, **React Hook Form**, and **Zod**.

---

## Features

### Storefront (User Side)
- **Home & Catalog**: Hero storefront, featured & new arrival products, nested category browsing (`/categories/electronics/mobile`), and full server-side filtering, search, sorting, and pagination on `/products`.
- **Product Details**: Variant selector, quantity selector (capped by stock), Add to Cart, Wishlist toggle, Out-of-Stock protection, related products, and Verified Buyer reviews inside React `<Suspense>` boundaries.
- **Cart & Wishlist**: Guest cart and wishlist persisted in `localStorage` via Zustand (`persist` middleware), hydration-safe UI, and automatic DB cart merge on login.
- **Checkout & Orders**: Cash on Delivery (COD) checkout protected by authentication, server-side stock and price validation, order tracking timeline, self-service cancellation (`PENDING`/`CONFIRMED`), and 7-day return requests (`DELIVERED`).

### Admin Panel (`/admin`)
- **Dashboard**: Real-time MongoDB aggregation for order counts and revenue ledger metrics (Today, Yesterday, This Week, Last Week, Net Total), recent orders, and low-stock alerts (`stock ≤ 5`).
- **Order Management**: Status tabs (opens on `PENDING` by default), search by order number or customer email, pagination, and state-machine-enforced transitions with required reasons and audit history.
- **Product CRUD**: React Hook Form + Zod validated Add/Edit product forms, soft-archive delete (`isActive: false`) to protect order history, and automatic storefront revalidation (`revalidatePath`).
- **Users & Reviews**: View registered users with order counts and moderate customer reviews with automatic product rating recalculation.

---

## Tech Stack
- **Framework**: Next.js 16 (App Router), TypeScript, Tailwind CSS
- **Database**: MongoDB with Mongoose
- **Authentication**: Auth.js (Credentials + Google OAuth) with bcryptjs
- **Client State**: Zustand (`persist` middleware)
- **Forms & Validation**: React Hook Form, Zod, Server Actions, Route Handlers

---

## Setup Instructions

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env.local` and fill in your MongoDB URI and Auth.js secret:
   ```bash
   cp .env.example .env.local
   ```
   Variables in `.env.example`:
   - `MONGODB_URI`
   - `AUTH_SECRET`
   - `AUTH_URL`
   - `AUTH_GOOGLE_ID`
   - `AUTH_GOOGLE_SECRET`

3. **Seed the database** (imports `scripts/product.json` and creates test users):
   ```bash
   npm run seed
   ```

4. **Run the development server**:
   ```bash
   npm run dev
   ```

---

## Test Accounts (Created by `npm run seed`)
- **Admin**: `admin@novacart.com` / `Admin@123`
- **Customer**: `user@novacart.com` / `User@123`

---

## Order Status Workflow & Transitions

Defined once in `src/lib/order-status.ts` and enforced on both the server and UI:

| From | To | Allowed Role | Stock & Ledger Effect |
|------|----|--------------|-----------------------|
| `PENDING` | `CONFIRMED` | Admin | — |
| `PENDING` | `REJECTED` | Admin | Restores product stock |
| `PENDING` | `CANCELLED` | User / Admin | Restores product stock |
| `CONFIRMED` | `SHIPPED` | Admin | — |
| `CONFIRMED` | `REJECTED` | Admin | Restores product stock |
| `CONFIRMED` | `CANCELLED` | User / Admin | Restores product stock |
| `SHIPPED` | `DELIVERED` | Admin | Sets `deliveredAt`, creates `SALE` (`+total`) `RevenueEntry` |
| `DELIVERED` | `RETURN_REQUESTED` | User (≤ 7 days) | — |
| `RETURN_REQUESTED` | `RETURNED` | Admin | Restores stock, creates `REFUND` (`-total`) `RevenueEntry` |
| `RETURN_REQUESTED` | `RETURN_REJECTED` | Admin | — |

Terminal statuses (`CANCELLED`, `REJECTED`, `RETURNED`, `RETURN_REJECTED`) cannot transition further.

---

## State Management Architecture

- **Why Zustand for Cart & Wishlist**: Cart and wishlist items are shared across the Navbar badge, product cards, product detail pages, `/cart`, `/wishlist`, and `/checkout`. Zustand provides minimal boilerplate, selector-based re-renders, and built-in `persist` middleware for `localStorage`.
- **Why no React Context Provider is needed for Zustand**: Zustand stores live outside the React component tree as module-level hooks (`useCartStore`, `useWishlistStore`), so any Client Component can subscribe directly without wrapping the app in state providers.
- **Why local UI state stays local**: Ephemeral UI state (dropdown open/closed, selected variant before clicking Add to Cart, form input values, confirmation prompts) stays inside component `useState` so it never pollutes global state.
- **Why backend product data is not the source of truth in the store**: `localStorage` only acts as a guest cart and local cache. Prices, stock availability, and active status are always re-verified from MongoDB on the server during checkout (`placeOrderAction`) and cart sync.
- **How Cart Sync works**:
  - Guests shop freely using `localStorage`.
  - Immediately upon login, `useCartSync` pushes guest items to `PUT /api/cart?merge=true`, which merges them with the user's database cart (summing matching `productId + variant` quantities capped at available stock, dropping inactive/deleted products) and updates the Zustand store (`setItems`).
  - While authenticated, cart changes sync to MongoDB; on logout, the local Zustand cart is cleared while the user's DB cart remains preserved for their next login.
