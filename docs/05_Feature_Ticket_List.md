# 🎫 BuildBazaar — Feature Ticket List

> **Version:** 1.1  
> **Last Updated:** December 2026  
> **Author:** BuildBazaar Engineering  
> **Status:** Living Document — Tracks all implemented features and future enhancements

---

## How to Read This Document

Each feature ticket follows this format:

- **ID**: Unique identifier (`BB-XXX`) grouped by module
- **Title**: Short, descriptive feature name
- **Priority**: P0 (Critical) · P1 (High) · P2 (Medium) · P3 (Low)
- **Status**: ✅ Done · 🚧 In Progress · 📋 Planned · 💡 Proposed
- **Module**: The feature area (Storefront, Auth, Orders, etc.)
- **Files Modified**: Key source files involved

---

## Module 1: Authentication & User Management

| ID | Title | Priority | Status | Description | Key Files |
|----|-------|----------|--------|-------------|-----------|
| BB-001 | User Registration (Customer/Seller) | P0 | ✅ Done | Self-service registration with role selection restricted to customer and seller roles | `RegisterPage.js`, `authSlice.js`, `userController.js` |
| BB-002 | JWT Login & Token Management | P0 | ✅ Done | Email/password authentication returning JWT with 30-day expiry, stored in localStorage | `LoginPage.js`, `authSlice.js`, `userController.js`, `authMiddleware.js` |
| BB-003 | Profile Management | P0 | ✅ Done | Update name, email, phone, address, and password from profile page | `ProfilePage.js`, `userController.js` |
| BB-004 | Forgot Password Flow | P0 | ✅ Done | Email-based password reset with crypto token, SHA-256 hash storage, 1-hour expiry | `ForgotPasswordPage.js`, `ResetPasswordPage.js`, `userController.js` |
| BB-005 | Admin User Creation | P0 | ✅ Done | Admin-only endpoint to create users with any role (including staff roles) | `DashboardPage.js`, `userController.js` |
| BB-006 | User Role Management | P0 | ✅ Done | Admin can change any user's role via dropdown in the Users & Roles tab | `DashboardPage.js`, `userController.js` |
| BB-007 | User Deletion | P0 | ✅ Done | Admin can delete user accounts | `DashboardPage.js`, `userController.js` |
| BB-008 | Global 401 Interceptor | P1 | ✅ Done | Axios interceptor automatically logs user out on expired/invalid JWT | `App.js` |
| BB-009 | CLI Role Promotion Script | P2 | ✅ Done | `node scripts/promoteUser.js <email> <role>` for direct DB role assignment | `scripts/promoteUser.js` |
| BB-011 | Auth Middleware User Caching | P1 | ✅ Done | Redis cache-aside (`user:auth:<id>`, 15m TTL) in `protect` with invalidation on profile/role/password/delete | `authMiddleware.js`, `userController.js`, `cache.js` |

---

## Module 2: Product Catalog & Discovery

| ID | Title | Priority | Status | Description | Key Files |
|----|-------|----------|--------|-------------|-----------|
| BB-101 | Product Listing with Pagination | P0 | ✅ Done | Paginated product grid (default 12 per page) with total page count | `AllProductsPage.js`, `productSlice.js`, `productController.js` |
| BB-102 | Full-Text Product Search | P0 | ✅ Done | Multi-field regex search across name, brand, category, description | `Navbar.js`, `AllProductsPage.js`, `productController.js` |
| BB-103 | Category Navigation & Filtering | P0 | ✅ Done | 10-category mega-menu with icons, URL-based category filtering | `Navbar.js`, `AllProductsPage.js` |
| BB-104 | Product Detail Page | P0 | ✅ Done | Comprehensive product view with image, pricing, stock, specs, highlights, delivery estimates | `ProductPage.js`, `productSlice.js` |
| BB-105 | Product CRUD (Seller) | P0 | ✅ Done | Create, edit, delete own products with image upload via React Dropzone | `DashboardPage.js`, `productController.js`, `uploadRoutes.js` |
| BB-106 | Product CRUD (Admin) | P0 | ✅ Done | Full product management across all sellers | `DashboardPage.js`, `productController.js` |
| BB-107 | Wholesale Tiered Pricing | P0 | ✅ Done | Configurable min-quantity/price tiers on products, dynamic cart recalculation | `Product.js`, `ProductPage.js`, `cartSlice.js` |
| BB-108 | Product Reviews & Ratings | P1 | ✅ Done | Star rating + comment submission, one review per user, auto-average recalculation | `ReviewProductPage.js`, `ProductPage.js`, `productController.js` |
| BB-109 | Product Recommendations | P1 | ✅ Done | Same-category product suggestions (max 4) on product detail page | `ProductPage.js`, `productController.js` |
| BB-110 | Top Rated Products | P1 | ✅ Done | API endpoint for top 3 rated products | `productController.js` |
| BB-111 | Seller Ownership Enforcement | P1 | ✅ Done | Sellers can only edit/delete their own products; admin can override | `productController.js` |
| BB-112 | Product Image Upload | P0 | ✅ Done | Multer-based image upload with extension + MIME type validation (jpg/jpeg/png) | `uploadRoutes.js`, `DashboardPage.js` |
| BB-114 | Public API Response Caching | P1 | ✅ Done | Redis cache-aside for products, offers, and FAQs with automatic write invalidation | `productController.js`, `offerController.js`, `faqController.js`, `cache.js` |

---

## Module 3: Shopping Cart & Checkout

| ID | Title | Priority | Status | Description | Key Files |
|----|-------|----------|--------|-------------|-----------|
| BB-201 | Shopping Cart | P0 | ✅ Done | Add/remove items, quantity adjustment with wholesale tier price recalculation | `CartPage.js`, `cartSlice.js` |
| BB-202 | Cart Persistence & Sync | P0 | ✅ Done | Guest `localStorage` persistence + Redis cross-device cart sync, guest merge on login, and server-side price/stock/coupon validation | `cartSlice.js`, `cartController.js`, `cartRoutes.js`, `App.js` |
| BB-203 | Multi-Step Checkout | P0 | ✅ Done | Cart → Shipping → Payment → Review → Place Order sequential flow | Checkout page components |
| BB-204 | Shipping Address Form | P0 | ✅ Done | Address input with pre-fill from saved address, GPS capture option | `ShippingPage.js` |
| BB-205 | Payment Method Selection | P0 | ✅ Done | Payment method selector (saved in Redux) | `PaymentPage.js` |
| BB-206 | Order Summary & Review | P0 | ✅ Done | Itemized pricing (items, tax, shipping, discount, total) before placing order | `PlaceOrderPage.js` |
| BB-207 | Coupon/Discount Application | P1 | ✅ Done | Coupon code input, API validation, discount applied to order total | `CartPage.js`, `offerSlice.js`, `offerController.js` |
| BB-208 | Demo Payment Simulation | P1 | ✅ Done | Simulated payment gateway with card input for testing | `DemoPaymentPage.js` |
| BB-209 | Payment Success Confirmation | P1 | ✅ Done | Confirmation page with order link after successful payment | `PaymentSuccessPage.js` |
| BB-210 | Add to Cart Toast | P2 | ✅ Done | Custom auto-dismissing toast with cart badge animation, suppressed on cart page | `AddToCartToast.js`, `ProductCard.js` |
| BB-211 | GPS Location Capture | P2 | ✅ Done | Browser geolocation API for delivery address capture | `Navbar.js` |

---

## Module 4: Order Lifecycle

| ID | Title | Priority | Status | Description | Key Files |
|----|-------|----------|--------|-------------|-----------|
| BB-301 | Standard Order Creation | P0 | ✅ Done | Create order from cart with shipping/payment data, auto-notification | `orderController.js`, `PlaceOrderPage.js` |
| BB-302 | Order Detail View | P0 | ✅ Done | Full order details with items, payment status, delivery status | `OrderPage.js`, `orderSlice.js` |
| BB-303 | Order History | P0 | ✅ Done | Customer's order list with status badges in tabbed view | `MyOrdersPage.js` |
| BB-304 | Payment Marking | P0 | ✅ Done | Mark order as paid with payment result recording | `orderController.js` |
| BB-305 | Delivery Marking | P0 | ✅ Done | Staff can mark orders as delivered with timestamp | `orderController.js` |
| BB-306 | Order Cancellation | P0 | ✅ Done | Support/admin can cancel orders with reason, customer notification, activity log | `orderController.js`, `SupportDashboard.js` |
| BB-307 | Refund Processing | P0 | ✅ Done | Configurable refund amount and status, activity logging, notification | `orderController.js`, `SupportDashboard.js` |
| BB-308 | Shipping Address Update | P1 | ✅ Done | Support/admin can update shipping address pre-delivery, old/new address logged | `orderController.js`, `SupportDashboard.js` |
| BB-309 | Item Return Requests | P1 | ✅ Done | Per-item return request with reason and status tracking | `OrderPage.js`, `orderController.js` |
| BB-311 | BullMQ Order Auto-Cancel | P1 | ✅ Done | Redis-backed BullMQ delayed jobs (10h timeout) replacing `setInterval` with hourly fallback sweep | `cronJobs.js`, `orderController.js`, `redis.js` |

---

## Module 5: Bulk Enquiry & Negotiation

| ID | Title | Priority | Status | Description | Key Files |
|----|-------|----------|--------|-------------|-----------|
| BB-401 | Bulk Enquiry Creation | P0 | ✅ Done | Create enquiry order with custom notes, bypasses standard payment | `PlaceOrderPage.js`, `orderController.js` |
| BB-402 | Enquiry Pipeline (5 States) | P0 | ✅ Done | pending → quoted → accepted / countered / rejected FSM | `orderController.js`, `Order.js` |
| BB-403 | Sales Quote Provision | P0 | ✅ Done | Sales team provides quote price and negotiation notes | `SalesDashboard.js`, `orderController.js` |
| BB-404 | Customer Counter-Offer | P0 | ✅ Done | Customer proposes alternative price with ownership verification | `MyOrdersPage.js`, `orderController.js` |
| BB-405 | Sales Counter-Offer | P0 | ✅ Done | Sales team proposes alternative price back to customer | `SalesDashboard.js`, `orderController.js` |
| BB-406 | Accept/Decline Counter | P0 | ✅ Done | Sales can accept or decline customer's counter-offer | `SalesDashboard.js`, `orderController.js` |
| BB-407 | Quote Acceptance | P0 | ✅ Done | Customer accepts quote, enquiry converts to standard order | `MyOrdersPage.js`, `orderController.js` |
| BB-408 | Enquiry Rejection | P0 | ✅ Done | Sales rejects enquiry, preserved for historical records | `SalesDashboard.js`, `orderController.js` |
| BB-409 | Kanban Board | P0 | ✅ Done | 4-column visual board: New → Quoted → Countered → Won | `SalesDashboard.js` |
| BB-410 | Live Sheet | P1 | ✅ Done | Real-time spreadsheet of won/closed deals | `SalesDashboard.js` |
| BB-411 | Sales Pipeline History | P1 | ✅ Done | Complete history with status filters and stats | `SalesDashboard.js` |
| BB-412 | Excel Export | P1 | ✅ Done | Export sales data and closed deals to `.xlsx` files | `SalesDashboard.js` (xlsx library) |

---

## Module 6: Notifications

| ID | Title | Priority | Status | Description | Key Files |
|----|-------|----------|--------|-------------|-----------|
| BB-501 | Real-Time Notification Bell | P0 | ✅ Done | Bell icon with unread count badge, Socket.IO-driven updates | `NotificationDropdown.js` |
| BB-502 | Order Lifecycle Notifications | P0 | ✅ Done | Auto-notifications on order placed, paid, delivered, cancelled | `orderController.js`, `notificationController.js` |
| BB-503 | Enquiry Notifications | P0 | ✅ Done | Notifications for quotes, counter-offers, accept/decline events | `orderController.js`, `notificationController.js` |
| BB-504 | Notification Dropdown UI | P1 | ✅ Done | Dropdown with type-specific icons, relative timestamps, read/unread styling | `NotificationDropdown.js` |
| BB-505 | Mark Read (Individual) | P1 | ✅ Done | Mark single notification as read | `notificationController.js`, `NotificationDropdown.js` |
| BB-506 | Mark All Read | P1 | ✅ Done | Batch mark all notifications as read | `notificationController.js`, `NotificationDropdown.js` |
| BB-507 | Background Polling | P1 | ✅ Done | Poll for new notifications every 30 seconds as fallback | `NotificationDropdown.js` |
| BB-508 | Non-Blocking Emission | P1 | ✅ Done | Socket emission failures never block API responses | All controllers |

---

## Module 7: Promotional Offers

| ID | Title | Priority | Status | Description | Key Files |
|----|-------|----------|--------|-------------|-----------|
| BB-601 | Offer CRUD | P1 | ✅ Done | Create, edit, delete promotional offers with discount codes | `SalesDashboard.js`, `offerController.js` |
| BB-602 | Offer Toggle | P1 | ✅ Done | Activate/deactivate offers without deletion | `SalesDashboard.js`, `offerController.js` |
| BB-603 | Coupon Validation | P1 | ✅ Done | Validate discount code with date range and product applicability | `offerController.js`, `CartPage.js` |
| BB-604 | Product-Specific Offers | P1 | ✅ Done | Target offers to specific products or make site-wide | `offerController.js`, `Offer.js` |
| BB-605 | Offer Marquee | P2 | ✅ Done | Scrolling banner of active offers on homepage | `HomePage.js` |
| BB-606 | Product Page Offers | P2 | ✅ Done | Display applicable offers on individual product pages | `ProductPage.js`, `offerSlice.js` |
| BB-607 | Real-Time Offer Sync | P2 | ✅ Done | `offerListUpdated` broadcast refreshes offers across all clients | `offerController.js`, `SalesDashboard.js` |

---

## Module 8: Support & CRM

| ID | Title | Priority | Status | Description | Key Files |
|----|-------|----------|--------|-------------|-----------|
| BB-701 | Support Ticket System | P0 | ✅ Done | Create tickets with subject/description, threaded message replies | `ContactSupportPage.js`, `ticketController.js`, `Ticket.js` |
| BB-702 | Ticket Status Management | P0 | ✅ Done | Open → In Progress → Closed with auto-progression on staff reply | `SupportDashboard.js`, `ticketController.js` |
| BB-703 | Ticket Messaging | P0 | ✅ Done | Threaded messages between customer and support within tickets | `SupportDashboard.js`, `ContactSupportPage.js`, `ticketController.js` |
| BB-704 | AI Chatbot | P1 | ✅ Done | Keyword-based bot for 10+ construction topics, floating widget | `Chatbot.js` |
| BB-705 | Live Chat System | P1 | ✅ Done | Real-time chat with bot → human escalation: Bot → Waiting → Active → Closed | `ChatSession.js`, `chatSessionController.js`, `SupportDashboard.js` |
| BB-706 | Chat Session Claiming | P1 | ✅ Done | Support agents claim waiting chat sessions | `SupportDashboard.js`, `chatSessionController.js` |
| BB-707 | FAQ/Knowledge Base | P1 | ✅ Done | FAQ CRUD with categories, publish/unpublish, visible on contact page | `SupportDashboard.js`, `faqController.js`, `FAQ.js` |
| BB-708 | User Lookup | P1 | ✅ Done | Search users by name, email, phone with detail view | `SupportDashboard.js`, `userController.js` |
| BB-709 | "View As" Impersonation | P2 | ✅ Done | Support agents see platform from customer's perspective | `SupportDashboard.js` |
| BB-710 | Activity Audit Trail | P1 | ✅ Done | Logged operations: cancellations, refunds, address changes, role changes | `ActivityLog.js`, `activityLogController.js`, `SupportDashboard.js` |
| BB-711 | Session Deduplication | P2 | ✅ Done | Only one active chat session per user | `chatSessionController.js` |

---

## Module 9: Admin Dashboard

| ID | Title | Priority | Status | Description | Key Files |
|----|-------|----------|--------|-------------|-----------|
| BB-801 | Admin Overview Panel | P0 | ✅ Done | Revenue stats, pending orders, total products, total users, quick links | `DashboardPage.js` |
| BB-802 | Full Product Management | P0 | ✅ Done | CRUD for all products across all sellers | `DashboardPage.js`, `productController.js` |
| BB-803 | Order Management | P0 | ✅ Done | View all orders (standard + enquiries), mark delivered | `DashboardPage.js`, `orderController.js` |
| BB-804 | User & Role Management | P0 | ✅ Done | User list, role assignment dropdown, create staff accounts, delete users | `DashboardPage.js`, `userController.js` |
| BB-805 | Team Monitor | P1 | ✅ Done | View sales/support team members, enquiry summaries, fulfillment stats | `DashboardPage.js` |
| BB-806 | Cross-Dashboard Access | P1 | ✅ Done | Admin has default access to both Sales and Support dashboards | `App.js`, `Navbar.js` |

---

## Module 10: Real-Time & Socket.IO

| ID | Title | Priority | Status | Description | Key Files |
|----|-------|----------|--------|-------------|-----------|
| BB-901 | Socket.IO Server Setup | P0 | ✅ Done | Attached to HTTP server with CORS, room management | `server.js` |
| BB-902 | User Room Joining | P0 | ✅ Done | Personal room joined on login for targeted notifications | `App.js`, `server.js` |
| BB-903 | Role Room Joining | P0 | ✅ Done | Sales/support join dedicated rooms for role-specific events | `App.js`, `server.js` |
| BB-904 | Chat Room Management | P1 | ✅ Done | Per-session chat rooms for live chat messaging | `server.js` |
| BB-905 | 10 Server-to-Client Events | P0 | ✅ Done | newNotification, orderStatusChanged, newEnquiry, etc. | All controllers |
| BB-906 | Socket.IO Client Lifecycle | P0 | ✅ Done | Auto-connect on login, auto-disconnect on logout | `App.js`, `utils/socket.js` |
| BB-907 | Graceful Emission | P1 | ✅ Done | All emissions wrapped in try/catch, never block API | All controllers |
| BB-908 | Global + Request IO | P1 | ✅ Done | `req.io` and `global.io` dual availability pattern | `server.js` |

---

## Module 11: UI/UX & Design

| ID | Title | Priority | Status | Description | Key Files |
|----|-------|----------|--------|-------------|-----------|
| BB-1001 | Dark Industrial Navbar | P0 | ✅ Done | Sleek black/white navbar with orange accents, compact controls | `Navbar.js` |
| BB-1002 | Hero Section with Video | P0 | ✅ Done | Full-width background video, dark overlay, glassmorphic CTA buttons | `HomePage.js` |
| BB-1003 | Category Cards Redesign | P1 | ✅ Done | Un-rounded bottom edges, bottom-aligned images, orange action links | `HomePage.js` |
| BB-1004 | Offer Banner Cards | P1 | ✅ Done | Promotional offer display cards with discount info | `OfferBannerCard.js` |
| BB-1005 | Responsive Mega-Menu | P1 | ✅ Done | 10-category navigation with icons, mobile drawer fallback | `Navbar.js` |
| BB-1006 | Framer Motion Animations | P1 | ✅ Done | Page transitions, hover effects, cart badge bump | Multiple files |
| BB-1007 | Mobile-Responsive Design | P0 | ✅ Done | Responsive layouts across all breakpoints | All components |
| BB-1008 | Loading & Empty States | P1 | ✅ Done | Spinners for loading, informative messages for empty data | All pages |
| BB-1009 | Status Badge System | P1 | ✅ Done | Color-coded badges for order/ticket/enquiry statuses | Multiple pages |
| BB-1010 | Multi-Column Footer | P2 | ✅ Done | Company info, links, categories, contact details | `Footer.js` |
| BB-1011 | Static Info Pages | P2 | ✅ Done | About, Terms, Privacy, FAQ, Shipping, Returns via URL slug | `InfoPage.js` |

---

## Module 12: DevOps & Infrastructure

| ID | Title | Priority | Status | Description | Key Files |
|----|-------|----------|--------|-------------|-----------|
| BB-1101 | Monorepo Setup | P0 | ✅ Done | Root package.json orchestrates client and server | `package.json` (root) |
| BB-1102 | Concurrent Dev Server | P0 | ✅ Done | `concurrently` runs client + server in parallel | `package.json` (root) |
| BB-1103 | Database Seeder | P1 | ✅ Done | 60+ products across 10 categories, 5 test user roles | `seed.js` |
| BB-1104 | Production Build Serving | P1 | ✅ Done | Express serves React build as static, SPA fallback | `server.js` |
| BB-1105 | Environment Configuration | P0 | ✅ Done | dotenv with PORT, MONGO_URI, JWT_SECRET, NODE_ENV, CLIENT_ORIGIN | `server/.env` |
| BB-1106 | Error Middleware | P0 | ✅ Done | Global error handler with environment-aware stack traces | `server.js` |
| BB-1107 | HTTP Request Logging | P2 | ✅ Done | Morgan logger in development mode | `server.js` |
| BB-1108 | Git Configuration | P2 | ✅ Done | `.gitignore` for node_modules, env files, build artifacts | `.gitignore` |

---

## Future Enhancement Tickets (Proposed)

| ID | Title | Priority | Status | Description |
|----|-------|----------|--------|-------------|
| BB-F001 | Payment Gateway Integration | P0 | 📋 Planned | Replace demo payment with Razorpay/Stripe integration |
| BB-F002 | Email Notifications | P0 | 📋 Planned | Send transactional emails for orders, password resets, quotes |
| BB-F003 | Product Image Gallery | P1 | 📋 Planned | Multiple images per product with carousel viewer |
| BB-F004 | Inventory Management | P1 | 📋 Planned | Auto-decrement stock on order, low-stock alerts |
| BB-F005 | Seller Analytics Dashboard | P1 | 📋 Planned | Revenue charts, sales trends, product performance metrics |
| BB-F006 | Invoice Generation | P1 | 📋 Planned | Auto-generate PDF invoices for paid orders |
| BB-F007 | Rate Limiting | P0 | 📋 Planned | `express-rate-limit` on auth and sensitive endpoints |
| BB-F008 | Search Autocomplete | P2 | 💡 Proposed | Real-time search suggestions as user types |
| BB-F009 | Wishlist | P2 | 💡 Proposed | Save products to a wishlist for later purchase |
| BB-F010 | Order Status Email Updates | P1 | 💡 Proposed | Automated email on each order status change |
| BB-F011 | Multi-Language Support | P3 | 💡 Proposed | i18n support for Hindi and regional languages |
| BB-F012 | Two-Factor Authentication | P1 | 💡 Proposed | TOTP-based 2FA for staff accounts |
| BB-F013 | Delivery Tracking Integration | P2 | 💡 Proposed | Integration with shipping carrier APIs for live tracking |
| BB-F014 | Mobile App (React Native) | P3 | 💡 Proposed | Dedicated mobile app for customers |
| BB-F015 | Advanced Analytics Dashboard | P2 | 💡 Proposed | Charts, graphs, and insights for admin/sales/support |

---

## Ticket Summary

| Module | Total | Done | Planned | Proposed |
|--------|:-----:|:----:|:-------:|:--------:|
| Auth & User Management | 10 | 10 | 0 | 0 |
| Product Catalog | 13 | 13 | 0 | 0 |
| Shopping Cart & Checkout | 11 | 11 | 0 | 0 |
| Order Lifecycle | 10 | 10 | 0 | 0 |
| Bulk Enquiry & Negotiation | 12 | 12 | 0 | 0 |
| Notifications | 8 | 8 | 0 | 0 |
| Promotional Offers | 7 | 7 | 0 | 0 |
| Support & CRM | 11 | 11 | 0 | 0 |
| Admin Dashboard | 6 | 6 | 0 | 0 |
| Real-Time & Socket.IO | 8 | 8 | 0 | 0 |
| UI/UX & Design | 11 | 11 | 0 | 0 |
| DevOps & Infrastructure | 8 | 8 | 0 | 0 |
| **Future Enhancements** | **15** | **0** | **6** | **9** |
| **TOTAL** | **130** | **115** | **6** | **9** |

---

> **Document End** — Add new tickets as features are planned and update status as work progresses.
