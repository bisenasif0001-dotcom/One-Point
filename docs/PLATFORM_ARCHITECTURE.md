# One Point Digital Services — Platform Architecture & Integration Blueprint

**Brand:** One Point (`One Point Digital Services`)  
**Center:** Milan Tower, Kursi Road, Lucknow · Helpline & WhatsApp: `+91 9473946181` · Email: `support@bisenonepoint.com` · Hours: `Mon – Sat, 9:00 AM – 8:00 PM`  
**Backend Entry:** `server.js` (HTTP Server, Port `4174`, SQLite WAL database `backend/data/opds-payments.sqlite` + optional PostgreSQL adapter)

---

## 1. Existing Project Audit Summary

### 1.1 Backend Architecture & Database
- **Core Server:** Native Node.js HTTP server (`server.js`) handling REST `/api/*` endpoints, CSP/security headers, CSRF protection (`opds_csrf`), customer session cookies/tokens (`auth_sessions`), admin API tokens (`X-Admin-Token`), rate limiting, and static/SSR HTML delivery.
- **Database Engine:** `backend/db.js` (`ERODatabaseAdapter` over Node SQLite `DatabaseSync` + optional `pg.Pool`) with 390 enterprise governance, workflow, catalog, document, communication, and financial tables:
  - **Catalog & Service DNA:** `services` (`195` active rows across strictly 4 active pillars: `E-Services` (142), `ProServe` (33), `EduPoint` (14), `CSC Services` (6)), `service_pricing_variants` (56 active variants), `service_dna_profiles`, `service_dna_layers` (12 layers: `identity`, `pricing`, `eligibility`, `documents`, `workflow`, `government_rules`, `ai_behaviour`, `customer_experience`, `automation`, `notifications`, `analytics`, `learning`).
  - **Orders & Payments:** `orders` (`OPDS-YYYYMMDD-NNNNNN`), `order_items`, `payments`, `transactions`, `invoices` (PDF invoices stored under `backend/data/invoices/`), `refunds`, `payment_logs`, `webhook_logs`.
  - **Workflow & Workforce:** `order_workflows`, `order_workflow_steps`, `order_timeline_events`, `order_workflow_tasks`, `task_assignments`, `staff`, `branch_registry`, `departments`.
  - **Customer & Security:** `users`, `auth_otps`, `auth_sessions`, `customer_profiles`, `customer_consents`, `customer_data_deletion_requests`, `order_documents`, `document_registry`, `support_tickets`, `conversations`, `conversation_messages`, `notifications`.

### 1.2 Audit Gaps Addressed by This Upgrade
1. **Pricing Breakdown Sync:** `backend/service-engine.js` previously overwrote `services.government_fee_paise` with stale DNA defaults, and `backend/pricing-engine.js` omitted `governmentFee`, `operatorFee`, `serviceCharge`, and `gstRate` from `publicPricingPayload`. Restoring `services` row precedence + exposing the transparent fee split enables honest separation of Official Government Fees vs. One Point Service Charges everywhere.
2. **Rich Service Detail Fields:** Added optional `image_url`, `description`, `benefits_json`, `eligibility_json`, `process_steps_json`, `instructions_json`, and `faqs_json` columns to `services` so Admin edits reflect automatically on dedicated `/services/:slug` pages.
3. **Single-Service API & Customer Notifications:** Added `GET /api/services/:slug` and session-authenticated `GET /api/customer/notifications` backed directly by SQLite `services` and `notifications`.
4. **SEO & Clean Routing:** Added server-side injected SEO metadata + JSON-LD (`Service`, `BreadcrumbList`) on `/services/:slug`, dynamic `/sitemap.xml`, `/robots.txt`, and clean multi-page routes.

---

## 2. Three-Surface Unified Ecosystem Map

```
Public Website (15+ Pages, EN/HI)
  │  GET /api/products · GET /api/services/:slug · POST /api/checkout-quote
  │  GET /api/applications/track/:orderId · GET /api/payment-methods
  ▼
Customer Intake & Portal (11 Modules)
  │  POST /api/auth/signup|login|otp/* · POST /api/service-bookings
  │  POST /api/payments/verify|retry · POST /api/orders/document-files
  │  GET /api/customer/orders|documents|invoices|notifications|conversations|tickets
  ▼
Central SQLite Database (backend/data/opds-payments.sqlite)
  │  orders · order_documents · payments · invoices · notifications · services
  ▲
One Point Service OS Admin Dashboard (/dashboard/)
     Order Pipeline · All Applications · Verify Queue · Desk Assignments
     Tasks & Follow-ups · Customer Directory · WhatsApp Desk · Payment Ledger
     Service Catalog (Live Bidirectional Sync) · Kabir AI Copilot (Admin-Only)
```

---

## 3. Website Page & Route Map

### Public Pages
| Route | Legacy File | Purpose |
|---|---|---|
| `/` | `index.html` | Flagship homepage (10 conversion & trust sections, command search, live workbench) |
| `/services` | `services.html` | Live searchable catalog browser (4 active pillars, pricing model & sub-category filters) |
| `/categories` | `categories.html` | Category & sub-category taxonomy explorer with live lowest-fee indicators |
| `/services/:slug` | `service-detail.html` | Dynamic SSR-SEO individual service page (breakdown, docs, eligibility, FAQs, variants) |
| `/pricing` | `pricing.html` | Transparent pricing matrix comparing Official Govt Fee vs. One Point Service Charge |
| `/how-it-works` | `how-it-works.html` | 6-step process, workflow state guide, verification & delivery SLA |
| `/track-application` | `track-application.html` | Real-time tracking (`OPDS-...`) + stage timeline + document checklist counter |
| `/about` | `about.html` | Center story, Milan Tower Lucknow desk overview, governance standards |
| `/contact` | `contact.html` | Center details, map/directions guidance, helpline/WhatsApp, ticket intake |
| `/help-center` | `help-center.html` | Topic directory and self-service troubleshooting hub |
| `/faqs` | `faqs.html` | Categorized, searchable FAQs |
| `/privacy-policy` | `privacy-policy.html` | Personal data & KYC document protection, 15-min signed URLs, 60-day deletion flow |
| `/terms` | `terms.html` | Independent facilitation terms (no govt affiliation / approval guarantee) |
| `/refund-policy` | `refund-policy.html` | Cancellation stages, govt fee non-refundability once paid, 5–7 day refund timeline |
| `/apply` | `apply.html` | 5-step guided booking, doc upload, Razorpay/PhonePe checkout & confirmation |
| `/signup` · `/login` | `signup.html` · `login.html` | Customer account creation, password login, Mobile OTP & OAuth flows |
| `/robots.txt` · `/sitemap.xml` | Dynamic (`server.js`) | Crawler rules & live active-catalog XML sitemap |

### Customer Portal (11 Integrated Modules)
Served across `/customer-account-overview.html`, `/customer-account-orders.html`, `/customer-account-order-detail.html`, `/customer-account-payments.html`, `/customer-account-invoices.html`, `/customer-account-vault.html`, `/customer-profile.html` (plus unified hash navigation for all 11 modules):
1. Overview · 2. My Applications · 3. New Application · 4. Application Tracking · 5. Document Management (signed locker + hide/deletion requests) · 6. Payment History + Retry · 7. Download Receipts (PDF GST Invoices) · 8. Notifications (`/api/customer/notifications`) · 9. WhatsApp Support (`/api/customer/conversations`) · 10. Help & Support Tickets (`/api/customer/tickets`) · 11. Profile & Settings (EN/हिं preference, verification, password).

---

## 4. Visual & Security Architecture
- **Aesthetic:** Stripe / Linear / Vercel / Apple Fintech clarity (`Plus Jakarta Sans` + `Inter` + `JetBrains Mono`), Daylight `#FAFAFB` + Obsidian `#090D16` contrast showcase + Full Dark Mode (`[data-theme="dark"]`).
- **Role Isolation:** Customer sessions (`opds_customer_session`) can never access `/api/admin/*` or Kabir AI Copilot (`AICommandCenterPanel`). Payment statuses only finalize after server-side signature verification (`/api/payments/verify`, `/api/webhooks/razorpay`, `/api/webhooks/phonepe`).
