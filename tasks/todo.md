# AI Child Book MVP — Task Tracker

## Phase 1: Foundation + Marketing Site
- [x] Project scaffold (package.json, configs, .gitignore)
- [x] Database schema (SQL migrations + seed template)
- [x] Supabase clients + TypeScript types
- [x] Auth + middleware (Google OAuth, route protection)
- [x] Shared UI components (Button, Card, Input, Spinner, Badge, Header, Footer)
- [x] Marketing homepage + demo flipbook
- [x] Template browsing + admin shell

## Phase 2: Creator Flow + Storage
- [x] Create book API route (POST /api/books)
- [x] Multi-step wizard pages (photos, story, style, review)
- [x] Direct-to-Supabase photo upload with signed URLs
- [x] Photo validation (5-10 images, JPEG/PNG, max 10MB)
- [x] Consent collection UI + audit logging
- [x] Draft auto-save on each wizard step
- [x] Template selection UI

## Phase 3: Async Generation + Preview
- [x] Generation job queue (DB-as-queue pattern)
- [x] Mock image generation adapter
- [x] Template interpolation ({{hero_name}} replacement)
- [x] PDF composition with pdf-lib
- [x] Watermark implementation
- [x] Book status polling page
- [x] Flipbook preview for generated books
- [x] Retry mechanism for failed page jobs

## Phase 4: Payments + Orders
- [x] Razorpay order creation API
- [x] Razorpay Standard Checkout integration (UPI + cards)
- [x] Client-side signature verification
- [x] Webhook handler with idempotency
- [x] Paid asset release (unwatermarked PDF)
- [x] Order history page

## Phase 5: Admin Ops + Print Adapter
- [x] Template CRUD (admin)
- [x] Order dashboard with filters
- [x] Regenerate failed page jobs (admin)
- [x] Print vendor adapter interface
- [x] Download final PDF (admin)
- [x] Fulfilment status sync
