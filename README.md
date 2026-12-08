# Diwali Assignment 2026

This repository contains two full-featured Next.js web applications built by **Dhyey Patel** (`dhyeyptl10`).

---

## Repository Structure

```text
Diwali-Assignment-2026/
├── assignment-1/       # BillingPro — SaaS Billing & Subscription Management Platform
├── assignment-2/       # NovaCart — Myntra-Style Full-Stack E-Commerce Web App
└── README.md           # Combined project overview & setup guide
```

---

## Assignment 1 — BillingPro (Billing & Subscription Management SaaS)

**Folder:** [`assignment-1/`](./assignment-1)

A centralized SaaS billing, customer, subscription, invoice, and payment management dashboard featuring a clean light-mode UI and interactive analytics.

### Key Features
- **Dashboard Analytics**: MRR, total collected revenue, active subscriptions, customer count, pending/overdue invoice alerts, and Recharts revenue & subscription growth charts.
- **Customers Module**: Full CRUD customer management with detailed customer views (overview, subscriptions, invoices, and payment history tabs).
- **Products & Pricing Plans**: Manage products and monthly, yearly, or one-time pricing tiers with feature lists.
- **Subscriptions Lifecycle**: Create subscriptions, track renewal progress bars, pause, resume, cancel, or switch plans with an activity timeline.
- **Invoices & Payments**: Line-item invoice builder with tax/discount calculation, downloadable invoice summary, payment recording, and live header notifications.

### Tech Stack
- **Framework**: Next.js 16 (App Router), React 19, TypeScript
- **Charts & UI**: Recharts, Lucide React, Custom CSS Design System
- **Persistence**: `localStorage` CRUD store with automatic demo seed data

### Run Assignment 1 Locally
```bash
cd assignment-1
npm install
npm run dev
```

---

## Assignment 2 — NovaCart (Full-Stack E-Commerce Web App)

**Folder:** [`assignment-2/`](./assignment-2)

A full-stack, Myntra-inspired e-commerce platform with a public **Storefront** and a role-protected **Admin Panel**.

### Key Features
- **Storefront (User Side)**:
  - Myntra-style editorial hero, category tiles, deals of the day, new arrivals, and product cards with rating pills and MRP discount badges.
  - Server-side filtering, search, sorting, and pagination on `/products`, plus nested category routes (`/categories/electronics/mobile`).
  - Persistent guest cart & wishlist using Zustand (`persist` middleware) with automatic database cart merge on login.
  - Authenticated Cash on Delivery (COD) checkout with server-side stock & price validation, order tracking timeline, self-service cancellation, 7-day return requests, and verified-buyer reviews.
- **Admin Panel (`/admin`)**:
  - Distinct dark-slate Admin Console with real-time MongoDB aggregation stats and a `RevenueEntry` ledger (`SALE` on `DELIVERED`, `REFUND` on `RETURNED`) for Today, Yesterday, This Week, Last Week, and Net Total.
  - Controlled order status workflow enforced by a single shared state machine (`src/lib/order-status.ts`) with automatic stock restoration on cancel/reject/return.
  - Product CRUD with React Hook Form + Zod, soft-archive delete, and automatic storefront revalidation (`revalidatePath`).

### Tech Stack
- **Framework**: Next.js 16 (App Router), TypeScript, Tailwind CSS v4
- **Database**: MongoDB with Mongoose
- **Authentication**: Auth.js (NextAuth v5) — Credentials (bcrypt) + Google OAuth
- **State & Forms**: Zustand (`persist`), React Hook Form, Zod, Server Actions, Route Handlers

### Run Assignment 2 Locally
```bash
cd assignment-2
npm install
cp .env.example .env.local   # Configure MONGODB_URI, AUTH_SECRET, AUTH_URL
npm run seed                 # Seeds 12 products + test Admin & Customer accounts
npm run dev
```

### Assignment 2 Test Accounts (after `npm run seed`)
- **Admin:** `admin@novacart.com` / `Admin@123` (`/admin`)
- **Customer:** `user@novacart.com` / `User@123`

For detailed architecture, order transition tables, and state-management notes, see [`assignment-2/README.md`](./assignment-2/README.md).
