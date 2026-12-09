# 📋 BuildBazaar — Product Requirements Document (PRD)

> **Version:** 1.0  
> **Last Updated:** August 2026  
> **Author:** BuildBazaar Engineering  
> **Status:** Living Document

---

## 1. Product Vision & Overview

### 1.1 Product Summary

BuildBazaar is a **full-stack B2B/B2C e-commerce platform** purpose-built for the construction industry. It enables the buying and selling of construction materials, tools, machinery, safety equipment, and rental services — connecting customers, sellers, and internal teams (Sales, Support, Admin) through a unified digital storefront with dedicated role-based dashboards.

### 1.2 Problem Statement

The construction materials supply chain is fragmented, opaque, and largely offline. Buyers struggle to compare prices, request bulk quotes, or track orders digitally. Sellers lack modern channels to reach contractors and builders. Internal sales and support teams need purpose-built tools to manage negotiation pipelines, customer tickets, and operational workflows — not generic CRM software.

### 1.3 Target Market

| Segment | Description |
|---------|-------------|
| **Customers (B2C)** | Independent contractors, homeowners, and small builders purchasing individual items or small quantities |
| **Customers (B2B)** | Construction firms, project managers, and procurement officers placing bulk orders via the enquiry pipeline |
| **Sellers** | Construction material manufacturers, distributors, and equipment rental companies |
| **Internal Teams** | Sales executives, customer support agents, and platform administrators |

### 1.4 Business Objectives

1. Digitize construction material procurement with a modern, Amazon-inspired shopping experience
2. Enable B2B bulk negotiation through a structured enquiry-to-order pipeline
3. Provide internal teams with specialized dashboards for sales pipeline management, customer support, and platform administration
4. Support wholesale tiered pricing for bulk purchases
5. Deliver real-time operational visibility across all platform activities

---

## 2. User Personas & Roles

The platform supports **5 distinct user roles**, each with dedicated capabilities and interface access.

### 2.1 Customer

| Attribute | Details |
|-----------|---------|
| **Description** | End-user who browses, purchases products, and creates bulk enquiries |
| **Registration** | Self-registration via `/register` (role: `customer`) |
| **Key Goals** | Find competitive prices, place orders quickly, negotiate bulk deals, track deliveries |
| **Access** | Storefront, cart, checkout, order history, enquiry negotiation, support tickets, chatbot, product reviews |

### 2.2 Seller

| Attribute | Details |
|-----------|---------|
| **Description** | Vendor who lists and manages their own products on the platform |
| **Registration** | Self-registration via `/register` (role: `seller`) |
| **Key Goals** | List products with competitive pricing, manage inventory, set wholesale tiers |
| **Access** | Seller Dashboard (`/dashboard`), product CRUD (own products only), order views |

### 2.3 Sales Team

| Attribute | Details |
|-----------|---------|
| **Description** | Internal team managing bulk enquiries, negotiation pipelines, and promotional offers |
| **Registration** | Admin-created only (`/api/users/admin-create`) |
| **Key Goals** | Respond to enquiries quickly, negotiate deals, manage promotions, hit revenue targets |
| **Access** | Sales Dashboard (`/sales/dashboard`): Quotes Kanban, Live Sheet, Order History, Offer Management |

### 2.4 Support Team

| Attribute | Details |
|-----------|---------|
| **Description** | Internal team handling customer service, order issues, and platform operations |
| **Registration** | Admin-created only |
| **Key Goals** | Resolve tickets fast, manage refunds/cancellations, provide live chat support |
| **Access** | Support Dashboard (`/support/dashboard`): Order Tracking, Tickets, Live Chat, FAQ Editor, User Lookup, Activity Logs |

### 2.5 Admin

| Attribute | Details |
|-----------|---------|
| **Description** | Platform superuser with full access to all features and dashboards |
| **Registration** | Seeded or admin-created |
| **Key Goals** | Oversee platform health, manage users and roles, ensure data integrity |
| **Access** | Admin Dashboard (`/dashboard`), Sales Dashboard, Support Dashboard — full CRUD on all entities |

---

## 3. Functional Requirements

### 3.1 Product Catalog & Discovery

| ID | Requirement | Priority | Status |
|----|-------------|----------|--------|
| PRD-101 | Browse products across 10 categories: Cement, Steel, Tools, Machinery, Rentals, Safety Equipment, Electrical, Plumbing, Paint, Sand & Aggregates | P0 | ✅ Implemented |
| PRD-102 | Full-text search across product name, brand, category, and description | P0 | ✅ Implemented |
| PRD-103 | Category-based filtering via mega-menu navigation (10 categories with icons) | P0 | ✅ Implemented |
| PRD-104 | Paginated product listing with configurable page size (default: 12) | P0 | ✅ Implemented |
| PRD-105 | Product detail page with image gallery, stock status, delivery estimates, highlights, and specifications | P0 | ✅ Implemented |
| PRD-106 | Same-category product recommendations (max 4 per product) | P1 | ✅ Implemented |
| PRD-107 | Wholesale tiered pricing displayed on product cards and detail pages | P0 | ✅ Implemented |
| PRD-108 | Featured product highlighting on homepage | P1 | ✅ Implemented |
| PRD-109 | Product reviews with star ratings (one review per user per product) | P1 | ✅ Implemented |

### 3.2 Shopping Cart & Checkout

| ID | Requirement | Priority | Status |
|----|-------------|----------|--------|
| PRD-201 | Add to cart with quantity management and dynamic wholesale tier price recalculation | P0 | ✅ Implemented |
| PRD-202 | Cart persistence across browser sessions (`localStorage` for guests) and cross-device Redis sync with server-side price/stock/coupon validation for logged-in users | P0 | ✅ Implemented |
| PRD-203 | Multi-step checkout flow: Cart → Shipping → Payment → Review → Place Order | P0 | ✅ Implemented |
| PRD-204 | Coupon/discount code input with real-time validation and application | P1 | ✅ Implemented |
| PRD-205 | Saved shipping addresses for returning users | P1 | ✅ Implemented |
| PRD-206 | Order summary with itemized pricing: items, tax, shipping, discount, total | P0 | ✅ Implemented |
| PRD-207 | Demo payment simulation for testing/demo purposes | P1 | ✅ Implemented |
| PRD-208 | GPS-based location capture for delivery address | P2 | ✅ Implemented |

### 3.3 Order Lifecycle Management

| ID | Requirement | Priority | Status |
|----|-------------|----------|--------|
| PRD-301 | Standard order creation with status tracking (placed → paid → delivered) | P0 | ✅ Implemented |
| PRD-302 | Order history with status badges and detailed order views | P0 | ✅ Implemented |
| PRD-303 | Order cancellation with reason recording and customer notification | P0 | ✅ Implemented |
| PRD-304 | Refund processing with configurable amount and status tracking | P0 | ✅ Implemented |
| PRD-305 | Shipping address updates on orders (pre-delivery only) | P1 | ✅ Implemented |
| PRD-306 | Per-item return requests with reason | P1 | ✅ Implemented |
| PRD-307 | Payment confirmation marking with payment result recording | P0 | ✅ Implemented |
| PRD-308 | Delivery status marking by authorized staff | P0 | ✅ Implemented |

### 3.4 Bulk Enquiry & Negotiation Pipeline

| ID | Requirement | Priority | Status |
|----|-------------|----------|--------|
| PRD-401 | Bulk enquiry creation with custom notes from customer | P0 | ✅ Implemented |
| PRD-402 | 5-state enquiry pipeline: Pending → Quoted → Accepted/Countered/Rejected | P0 | ✅ Implemented |
| PRD-403 | Bidirectional counter-offers: both customer and sales can propose counters | P0 | ✅ Implemented |
| PRD-404 | Enquiry-to-standard-order conversion on acceptance (enables payment) | P0 | ✅ Implemented |
| PRD-405 | Kanban board view for sales team to manage enquiry pipeline | P0 | ✅ Implemented |
| PRD-406 | Sales pipeline history with complete won/lost/pending tracking | P1 | ✅ Implemented |
| PRD-407 | Excel export of sales pipeline data and closed deals | P1 | ✅ Implemented |

### 3.5 User Authentication & Account Management

| ID | Requirement | Priority | Status |
|----|-------------|----------|--------|
| PRD-501 | User registration with role selection (Customer/Seller only for self-registration) | P0 | ✅ Implemented |
| PRD-502 | JWT-based authentication with 30-day token expiry | P0 | ✅ Implemented |
| PRD-503 | Forgot password flow with email-based reset token (1-hour expiry) | P0 | ✅ Implemented |
| PRD-504 | Profile management: name, email, phone, address, password update | P0 | ✅ Implemented |
| PRD-505 | Admin-only user creation with any role assignment | P0 | ✅ Implemented |
| PRD-506 | User role management by admin (promote/demote roles) | P0 | ✅ Implemented |
| PRD-507 | User deletion by admin | P0 | ✅ Implemented |
| PRD-508 | Global 401 interceptor for automatic logout on token expiry | P1 | ✅ Implemented |

### 3.6 Notifications System

| ID | Requirement | Priority | Status |
|----|-------------|----------|--------|
| PRD-601 | Real-time in-app notification bell with unread count badge | P0 | ✅ Implemented |
| PRD-602 | Auto-generated notifications on order lifecycle events (placed, paid, delivered, cancelled) | P0 | ✅ Implemented |
| PRD-603 | Auto-generated notifications on enquiry events (quote received, counter proposed, accepted, declined) | P0 | ✅ Implemented |
| PRD-604 | Notification dropdown with type-specific icons, relative timestamps, read/unread status | P1 | ✅ Implemented |
| PRD-605 | Mark individual or all notifications as read | P1 | ✅ Implemented |
| PRD-606 | Background polling every 30 seconds for new notifications | P1 | ✅ Implemented |

### 3.7 Promotional Offers & Coupons

| ID | Requirement | Priority | Status |
|----|-------------|----------|--------|
| PRD-701 | Create promotional offers with discount code, percentage, and validity dates | P1 | ✅ Implemented |
| PRD-702 | Product-specific or site-wide offer targeting | P1 | ✅ Implemented |
| PRD-703 | Offer toggle (active/inactive) without deletion | P1 | ✅ Implemented |
| PRD-704 | Coupon validation endpoint with date range and product applicability checks | P1 | ✅ Implemented |
| PRD-705 | Live offer marquee on homepage | P2 | ✅ Implemented |
| PRD-706 | Product-specific offers displayed on product detail page | P2 | ✅ Implemented |

### 3.8 Support & CRM

| ID | Requirement | Priority | Status |
|----|-------------|----------|--------|
| PRD-801 | Support ticket creation and threaded messaging | P0 | ✅ Implemented |
| PRD-802 | Ticket status management: Open → In Progress → Closed | P0 | ✅ Implemented |
| PRD-803 | Auto-progression to "In Progress" when staff replies | P1 | ✅ Implemented |
| PRD-804 | AI chatbot with keyword-based responses for 10+ construction topics | P1 | ✅ Implemented |
| PRD-805 | Live chat with bot → human escalation pipeline (Bot → Waiting → Active → Closed) | P1 | ✅ Implemented |
| PRD-806 | FAQ/Knowledge base CMS with category-based publishing | P1 | ✅ Implemented |
| PRD-807 | User lookup by name, email, or phone (support/admin) | P1 | ✅ Implemented |
| PRD-808 | "View As" impersonation mode for support agents | P2 | ✅ Implemented |

### 3.9 Admin Operations

| ID | Requirement | Priority | Status |
|----|-------------|----------|--------|
| PRD-901 | Admin overview dashboard with revenue stats, order counts, user counts | P0 | ✅ Implemented |
| PRD-902 | Full product CRUD across all sellers | P0 | ✅ Implemented |
| PRD-903 | User & role management with create, edit, delete, and role assignment | P0 | ✅ Implemented |
| PRD-904 | Team monitor with sales/support activity summaries | P1 | ✅ Implemented |
| PRD-905 | Activity audit trail for all sensitive operations (refunds, cancellations, role changes) | P1 | ✅ Implemented |

---

## 4. Non-Functional Requirements

### 4.1 Performance

| ID | Requirement |
|----|-------------|
| NFR-01 | API response time < 500ms for standard CRUD operations |
| NFR-02 | Real-time events delivered within < 1 second via Socket.IO |
| NFR-03 | Client-side navigation < 200ms between pages (SPA) |
| NFR-04 | Product search with pagination returns results within 500ms |

### 4.2 Scalability

| ID | Requirement |
|----|-------------|
| NFR-05 | Support 10,000+ products in catalog with paginated retrieval |
| NFR-06 | Support 100+ concurrent WebSocket connections |
| NFR-07 | Database indexed on high-query fields (user, entityType+entityId) |

### 4.3 Usability

| ID | Requirement |
|----|-------------|
| NFR-08 | Responsive design across mobile, tablet, and desktop breakpoints |
| NFR-09 | ARIA labels and semantic HTML for accessibility |
| NFR-10 | Consistent micro-interactions with Framer Motion animations |
| NFR-11 | Toast notifications for all user-facing actions (success/error/info) |
| NFR-12 | Loading states and empty states for all data-driven views |

### 4.4 Reliability

| ID | Requirement |
|----|-------------|
| NFR-13 | Graceful Socket.IO emission failure (never breaks API response) |
| NFR-14 | Global error middleware with environment-aware stack traces |
| NFR-15 | Cart and auth state persisted to localStorage for session recovery |
| NFR-16 | Auto-logout on JWT expiry via Axios interceptor |

---

## 5. Product Categories

The platform supports 10 construction-specific product categories:

| # | Category | Example Products |
|---|----------|-----------------|
| 1 | Cement | Portland cement, white cement, rapid-setting cement |
| 2 | Steel | TMT bars, structural steel, reinforcement mesh |
| 3 | Sand & Aggregates | River sand, M-sand, crushed stone aggregates |
| 4 | Bricks & Blocks | Red bricks, fly ash bricks, AAC blocks |
| 5 | Tiles & Flooring | Ceramic tiles, vitrified tiles, marble flooring |
| 6 | Paints & Coatings | Interior/exterior paints, primers, waterproofing |
| 7 | Pipes & Fittings | PVC pipes, CPVC fittings, GI pipes |
| 8 | Electrical Supplies | Wires, switches, MCBs, distribution boards |
| 9 | Tools & Safety | Power tools, hand tools, helmets, safety gear |
| 10 | Machinery & Equipment | Concrete mixers, excavators, scaffolding, cranes |

---

## 6. Success Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| **Enquiry Response Time** | < 24 hours | Time from enquiry creation to first quote |
| **Enquiry Conversion Rate** | > 30% | Enquiries reaching "accepted" status |
| **Order Completion Rate** | > 85% | Orders reaching "delivered" status |
| **Support Ticket Resolution** | < 48 hours | Time from ticket creation to "Closed" |
| **User Registration Growth** | Month-over-month increase | New registrations per month |
| **Average Order Value** | Track and increase over time | Total revenue / number of orders |

---

## 7. Glossary

| Term | Definition |
|------|-----------|
| **Standard Order** | A regular e-commerce purchase through the cart → checkout flow |
| **Enquiry** | A bulk purchase request that enters the negotiation pipeline |
| **Quote** | A price offered by the sales team in response to an enquiry |
| **Counter-offer** | An alternative price proposed by either the customer or sales team |
| **Wholesale Tier** | A price bracket that applies when a customer orders above a minimum quantity threshold |
| **Kanban** | A column-based visual board used by sales to track enquiry pipeline stages |
| **Live Sheet** | A real-time spreadsheet view of won/closed deals with export capability |
| **Staff** | Collective term for admin, sales, and support roles |
| **Activity Log** | An audit trail entry recording a sensitive platform action |

---

> **Document End** — This PRD is maintained as a living document and should be updated as new features are planned and shipped.
