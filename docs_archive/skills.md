# BuildBazar — Technical Skills & Capabilities Document

> **Last Updated:** August 2026  
> **Project:** BuildBazar (Construction Equipment E-Commerce Platform)

---

## Table of Contents

1. [Backend Skills](#1-backend-skills)
   - 1.1 [Server & Runtime](#11-server--runtime)
   - 1.2 [Database & Data Modeling](#12-database--data-modeling)
   - 1.3 [Authentication & Authorization](#13-authentication--authorization)
   - 1.4 [API Design & REST Endpoints](#14-api-design--rest-endpoints)
   - 1.5 [Real-Time Communication](#15-real-time-communication)
   - 1.6 [File Handling](#16-file-handling)
   - 1.7 [Notification Engine](#17-notification-engine)
   - 1.8 [Business Logic & Workflows](#18-business-logic--workflows)
   - 1.9 [Error Handling & Logging](#19-error-handling--logging)
   - 1.10 [Data Seeding & Scripts](#110-data-seeding--scripts)
2. [Frontend Skills](#2-frontend-skills)
   - 2.1 [React Application Architecture](#21-react-application-architecture)
   - 2.2 [State Management](#22-state-management)
   - 2.3 [Routing & Navigation](#23-routing--navigation)
   - 2.4 [UI/UX Design & Styling](#24-uiux-design--styling)
   - 2.5 [E-Commerce Functionality](#25-e-commerce-functionality)
   - 2.6 [Dashboard Development](#26-dashboard-development)
   - 2.7 [Real-Time Features](#27-real-time-features)
   - 2.8 [Form Handling & Validation](#28-form-handling--validation)
   - 2.9 [Search & Filtering](#29-search--filtering)
   - 2.10 [Chatbot Integration](#210-chatbot-integration)
   - 2.11 [Data Export](#211-data-export)
3. [Full-Stack Integration Skills](#3-full-stack-integration-skills)
4. [DevOps & Tooling Skills](#4-devops--tooling-skills)
5. [Domain-Specific Skills](#5-domain-specific-skills)

---

## 1. Backend Skills

### 1.1 Server & Runtime

| Skill | Implementation | File(s) |
|---|---|---|
| **Node.js Runtime** | Server-side JavaScript execution with CommonJS module system | All server files |
| **Express 5 Framework** | Latest Express with async route support, middleware chaining, and body parsing | `server.js` |
| **HTTP Server Creation** | Manual `http.createServer(app)` for Socket.IO attachment alongside Express | `server.js` L74 |
| **CORS Configuration** | Cross-origin resource sharing for API + WebSocket with credentials | `server.js` L33, L77-82 |
| **Environment-Based Configuration** | Conditional behavior based on `NODE_ENV` (dev logging, production static serving) | `server.js` L28-59 |
| **Static File Serving** | Express static middleware for uploads and production React build | `server.js` L47-54 |
| **SPA Fallback** | Catch-all route serving `index.html` in production for client-side routing | `server.js` L52-54 |
| **Concurrent Process Management** | Running client and server simultaneously using `concurrently` | Root `package.json` |

---

### 1.2 Database & Data Modeling

| Skill | Implementation | File(s) |
|---|---|---|
| **MongoDB with Mongoose** | ODM for schema definition, validation, query building, and connection management | `config/db.js`, all models |
| **Schema Design** | 9 domain models with proper types, enums, defaults, and validation | `models/` directory |
| **Embedded Subdocuments** | Reviews inside Product, Messages inside Ticket/ChatSession, Order Items inside Order | `Product.js`, `Ticket.js`, `ChatSession.js`, `Order.js` |
| **Document References (ObjectId)** | User → Product, User → Order, Order → Product, Ticket → Order, etc. | All models |
| **Compound Indexes** | `{ entityType: 1, entityId: 1 }` on ActivityLog for efficient entity-scoped queries | `ActivityLog.js` L29 |
| **Field-Level Indexes** | `user` field indexed on Notification model | `Notification.js` L9 |
| **Sparse Unique Indexes** | `discountCode` on Offer — unique but allows nulls | `Offer.js` L11-12 |
| **Pre-Save Hooks** | Automatic password hashing before User document save | `User.js` L44-51 |
| **Instance Methods** | `matchPassword()` on User for bcrypt comparison | `User.js` L40-42 |
| **Enum Validation** | Role enum on User, status enums on Order/Ticket/ChatSession/Notification, category enum on FAQ | All models |
| **Default Value Functions** | Dynamic default for `validUntil` (7 days from now) on Offer | `Offer.js` L30 |
| **Timestamps** | Automatic `createdAt` and `updatedAt` on all 9 models | All models |
| **Population (Joins)** | `populate()` used extensively for user names, product details, agent info | All controllers |

---

### 1.3 Authentication & Authorization

| Skill | Implementation | File(s) |
|---|---|---|
| **JWT Authentication** | Token generation (30-day expiry), Bearer token extraction, verification | `userController.js` L5-8, `authMiddleware.js` L4-26 |
| **Password Hashing** | bcryptjs with salt rounds of 10 | `User.js` L44-51 |
| **Password Reset Flow** | Crypto token generation → SHA-256 hashing → 1-hour expiry → token verification → password update | `userController.js` L109-174 |
| **Case-Insensitive Email** | Regex-based case-insensitive email lookup across all auth operations | `userController.js` L17, L38, L77, L117 |
| **Role-Based Access Control** | 7 middleware functions covering 5 roles with hierarchical permissions | `authMiddleware.js` |
| **Role Escalation Prevention** | Self-registration limited to `customer`/`seller`; staff roles require admin action | `userController.js` L47-48 |
| **Admin User Creation** | Dedicated endpoint for admins to create users with any role | `userController.js` L73-104 |
| **Multi-Level Authorization** | `protect` → role guard → controller, with role combinations (e.g., `supportOrAdmin`, `staff`) | `authMiddleware.js` |

**RBAC Hierarchy:**
```
Admin ⊃ Sales ⊃ Seller
Admin ⊃ Support
Admin ⊃ Staff (Admin + Sales + Support)
```

---

### 1.4 API Design & REST Endpoints

| Skill | Implementation | File(s) |
|---|---|---|
| **RESTful API Design** | 75 endpoints across 10 resource modules following REST conventions | All route files |
| **Resource-Based Routing** | `/api/users`, `/api/products`, `/api/orders`, etc. | `server.js` L36-45 |
| **Nested Resources** | `/:id/reviews`, `/:id/messages`, `/:id/quote`, `/:entityType/:entityId` | Product, Ticket, Order, ActivityLog routes |
| **Query Parameter Filtering** | `keyword`, `category`, `pageNumber`, `pageSize` on product listing | `productController.js` L6-29 |
| **Pagination** | Server-side pagination with `page`, `pages`, and configurable `pageSize` | `productController.js` L7-8, L23-28 |
| **Multi-Field Search** | `$or` with `$regex` across name, brand, category, description | `productController.js` L11-18 |
| **Date Range Filtering** | Active offers filtered by `validFrom` ≤ now ≤ `validUntil` | `offerController.js` L9-13 |
| **Conditional Queries** | Site-wide vs product-specific offers using `$or` + `$size` | `offerController.js` L138-141 |
| **Async Route Handlers** | Both `async/await` patterns and `express-async-handler` wrapper | Controllers |
| **Proper HTTP Status Codes** | `201` for creation, `400` for validation, `401` for auth, `404` for not found, `500` for server errors | All controllers |
| **Consistent Error Responses** | `{ message, stack? }` JSON format with conditional stack traces | `server.js` L62-69 |

---

### 1.5 Real-Time Communication

| Skill | Implementation | File(s) |
|---|---|---|
| **Socket.IO Server Setup** | Socket.IO attached to HTTP server with CORS config and credential support | `server.js` L76-82 |
| **Room-Based Broadcasting** | User rooms (userId), role rooms (`sales`, `support`), chat rooms (`chat_{sessionId}`) | `server.js` L92-126 |
| **Server-to-Client Events** | 10 custom events: `newNotification`, `orderStatusChanged`, `newEnquiry`, `enquiryStatusChanged`, `quoteUpdated`, `quoteStatusChanged`, `quoteCounterProposed`, `newChatEscalation`, `newChatMessage`, `offerListUpdated` | All controllers |
| **Client-to-Server Events** | 4 join events: `joinRoom`, `joinSalesRoom`, `joinSupportRoom`, `joinChatRoom` | `server.js` L95-124 |
| **Dual Emission Path** | `req.io` (from middleware) or `global.io` (fallback) for reliable emission from any context | All controllers |
| **Graceful Emission** | All socket emissions wrapped in try/catch to prevent notification failures from breaking API responses | All controllers |
| **Targeted Notifications** | Per-user emissions via `io.to(userId.toString()).emit(...)` | `notificationController.js` L17 |
| **Broadcast Events** | Global `io.emit('offerListUpdated')` for all connected clients | `offerController.js` L42 |

---

### 1.6 File Handling

| Skill | Implementation | File(s) |
|---|---|---|
| **Multer File Upload** | Disk storage with custom filename generation | `uploadRoutes.js` L6-16 |
| **File Type Validation** | Extension + MIME type double-check for jpg/jpeg/png | `uploadRoutes.js` L18-28 |
| **Path Normalization** | Backslash-to-forward-slash conversion in response path | `uploadRoutes.js` L38 |
| **Static File Serving** | `express.static()` for the uploads directory | `server.js` L47 |

---

### 1.7 Notification Engine

| Skill | Implementation | File(s) |
|---|---|---|
| **Internal Helper Pattern** | `createNotification()` is a reusable internal function, not exposed as a route | `notificationController.js` L5-24 |
| **Dual Delivery** | DB persistence + real-time Socket.IO emission in single operation | `notificationController.js` L5-24 |
| **Typed Notifications** | 8 notification types with distinct semantic meaning | `Notification.js` L14-23 |
| **Non-Blocking Notifications** | Notification failures are caught and logged, never block the main request | `orderController.js` (multiple try/catch blocks) |
| **Batch Operations** | Mark all notifications as read with `updateMany` | `notificationController.js` L72-75 |
| **Count Queries** | Efficient unread count with `countDocuments` | `notificationController.js` L88-90 |
| **Ownership Verification** | Verify notification belongs to requesting user before marking read | `notificationController.js` L54 |

---

### 1.8 Business Logic & Workflows

| Skill | Implementation | File(s) |
|---|---|---|
| **Standard Order Lifecycle** | Create → Pay → Deliver (with notifications at each stage) | `orderController.js` L8-145 |
| **Enquiry/Negotiation Pipeline** | 5-state FSM: pending → quoted → accepted/countered/rejected | `orderController.js` L166-566 |
| **Bidirectional Counter-Offers** | Both customer (`proposeCounter`) and sales (`salesProposeCounter`) can counter | `orderController.js` L324-427 |
| **Enquiry-to-Order Conversion** | On acceptance, `orderType` changes from `enquiry` to `standard` with price alignment | `orderController.js` L292-298 |
| **Order Cancellation** | Validation (not delivered), reason recording, activity logging, customer notification | `orderController.js` L601-647 |
| **Refund Processing** | Payment verification, configurable amount/status, activity logging, notification | `orderController.js` L652-690 |
| **Shipping Address Updates** | Pre-delivery validation, old/new address logging, activity trail | `orderController.js` L695-725 |
| **Item Return Requests** | Per-item return with status tracking and reason | `orderController.js` L204-228 |
| **Product Review System** | One-review-per-user enforcement, auto-recalculation of average rating and count | `productController.js` L125-160 |
| **Wholesale Tier Pricing** | Tiered bulk pricing stored on product, applied dynamically on cart | `Product.js` L62-67, `cartSlice.js` L29-39 |
| **Coupon Validation** | Code lookup, date range check, product applicability (site-wide vs specific) | `offerController.js` L152-195 |
| **Product Recommendations** | Same-category product suggestions (max 4) | `productController.js` L181-194 |
| **Chat Escalation Pipeline** | Bot → Waiting → Agent Claims → Active → Closed | `chatSessionController.js` |
| **Activity Audit Trail** | Automatic logging of cancellations, refunds, and address changes with performer tracking | `activityLogController.js`, `orderController.js` |
| **Ticket Auto-Progression** | Status auto-updates to "In Progress" when support/admin replies | `ticketController.js` L77-79 |
| **Session Deduplication** | Only one active chat session per user (existing session returned on re-create) | `chatSessionController.js` L9-16 |
| **Seller Ownership Enforcement** | Product edit/delete restricted to the creating seller (or admin override) | `productController.js` L51-57, L99-105 |
| **Sales Pipeline Analytics** | Separate endpoints for pipeline history vs won deals | `orderController.js` L545-566 |

---

### 1.9 Error Handling & Logging

| Skill | Implementation | File(s) |
|---|---|---|
| **Global Error Middleware** | Catch-all Express error handler with environment-aware stack trace exposure | `server.js` L62-69 |
| **Async Error Wrapping** | `express-async-handler` for automatic async/await error catching | `ticketController.js`, `faqController.js`, `chatSessionController.js`, `activityLogController.js` |
| **Request Logging** | Morgan HTTP logger in development mode | `server.js` L28-30 |
| **Graceful Error Recovery** | Socket emission, notification creation all wrapped in try/catch | Throughout controllers |
| **Process Exit on DB Failure** | `process.exit(1)` on MongoDB connection failure | `config/db.js` L9 |

---

### 1.10 Data Seeding & Scripts

| Skill | Implementation | File(s) |
|---|---|---|
| **Database Seeding** | 60+ products across 10 categories with realistic pricing and wholesale tiers | `seed.js` |
| **Test User Creation** | Pre-configured users for all 5 roles | `seed.js` |
| **CLI Role Management** | `promoteUser.js` script for manual role assignment | `scripts/promoteUser.js` |
| **Idempotent Seeding** | Script clears existing data before re-seeding | `seed.js` |

---

## 2. Frontend Skills

### 2.1 React Application Architecture

| Skill | Implementation | File(s) |
|---|---|---|
| **React 19** | Latest React with `createRoot` API, functional components, hooks | All frontend files |
| **Component-Based Architecture** | 5 reusable components + 22 page components | `components/`, `pages/` |
| **React Hooks** | `useState`, `useEffect`, `useSelector`, `useDispatch`, `useRef`, `useNavigate`, `useLocation`, `useParams` | All components |
| **Conditional Rendering** | Role-based UI, authentication-gated content, loading/error states | All pages |
| **Effect Lifecycle Management** | Socket connection/disconnection on auth state changes, data fetching on mount, cleanup on unmount | `App.js`, all pages |
| **Controlled Components** | All forms use React state with controlled inputs | All form pages |
| **React.Fragment & JSX** | Modern JSX patterns with conditional rendering and list rendering | All components |

---

### 2.2 State Management

| Skill | Implementation | File(s) |
|---|---|---|
| **Redux Toolkit** | `configureStore`, `createSlice`, `createAsyncThunk` | `store/index.js`, all slices |
| **6 Redux Slices** | auth, products, cart, orders, notifications, offers | `store/slices/` |
| **Async Thunks** | 16 async thunks for API communication with loading/error handling | All slices |
| **Local Storage Persistence** | Cart items, shipping address, user info, applied coupon persisted across sessions | `authSlice.js`, `cartSlice.js` |
| **Cross-Slice Actions** | Notification slice listens to auth `logout` action to clear state | `notificationSlice.js` L82-87 |
| **Optimistic State Updates** | Cart modifications and notification mark-as-read update state immediately | `cartSlice.js`, `notificationSlice.js` |
| **Error State Management** | Consistent error handling with `rejectWithValue` pattern across all thunks | All slices |
| **Success Flag Pattern** | `successCreate`, `successUpdate`, `successDelete` flags for side-effect triggers | `offerSlice.js` |

---

### 2.3 Routing & Navigation

| Skill | Implementation | File(s) |
|---|---|---|
| **React Router 7** | Latest router with `Routes`/`Route` components | `App.js` |
| **26 Routes** | Covering all pages including parameterized routes | `App.js` L64-91 |
| **URL Parameters** | `:id`, `:keyword`, `:category`, `:token`, `:slug` | `App.js` |
| **Programmatic Navigation** | `useNavigate()` for redirects after login, order creation, etc. | Multiple pages |
| **Shared Route Components** | `AllProductsPage` reused for search, category, and all-products routes | `App.js` L86-88 |
| **Route-Based Page Titles** | Dynamic page content based on URL parameters | `AllProductsPage.js`, `InfoPage.js` |

---

### 2.4 UI/UX Design & Styling

| Skill | Implementation | File(s) |
|---|---|---|
| **TailwindCSS 3** | Utility-first CSS with custom theme configuration | `tailwind.config.js`, all components |
| **Custom Theme** | Custom colors (amazon_blue, amazon_yellow, light_bg), marquee animation | `tailwind.config.js` |
| **Responsive Design** | Mobile-first responsive layouts with Tailwind breakpoints | All components |
| **Framer Motion Animations** | Page transitions, hover effects, micro-animations | Pages and components |
| **Lucide React Icons** | 20+ icons used consistently (Search, ShoppingCart, User, Bell, etc.) | All components |
| **Toast Notifications** | `custom modals` for user feedback on actions (success/error/info) | Multiple pages |
| **Mega Menu** | Category dropdown with icons for 10 construction material categories | `Navbar.js` |
| **Mobile Drawer** | Off-canvas navigation for mobile devices | `Navbar.js` |
| **Badge Indicators** | Cart count badge, notification unread badge | `Navbar.js`, `NotificationDropdown.js` |
| **Industrial Navbar Refresh** | Dark header with orange accent line, compact location/search controls, and outlined account/cart buttons | `Navbar.js` |
| **Homepage Hero Refresh** | Construction hero image with bold CTA buttons and a four-panel feature strip beneath the banner | `HomePage.js` |
| **Offer Marquee** | Horizontal scrolling banner for active promotions | `HomePage.js` |
| **Status Badges** | Color-coded badges for order status, enquiry status, ticket status | Multiple pages |
| **Kanban Board** | Drag-less column-based view for enquiry pipeline | `SalesDashboard.js` |
| **Tabbed Interfaces** | Tab switching between views (Orders/Enquiries, Dashboard sections) | `MyOrdersPage.js`, `SalesDashboard.js`, `SupportDashboard.js` |
| **Modal Dialogs** | In-page modals for editing, confirmation, and detail views | `SalesDashboard.js`, `SupportDashboard.js`, `DashboardPage.js` |
| **Loading States** | Spinner/skeleton patterns during data fetching | All pages |
| **Empty States** | Informative empty state messages when no data is available | All listing pages |

---

### 2.5 E-Commerce Functionality

| Skill | Implementation | File(s) |
|---|---|---|
| **Product Catalog** | Paginated product listing with grid layout and product cards | `AllProductsPage.js`, `ProductCard.js` |
| **Classic Product Cards** | Simpler reusable product card layout with consistent CTA alignment across rows | `ProductCard.js`, `HomePage.js`, `AllProductsPage.js` |
| **Product Detail** | Full product page with image, description, pricing, stock, reviews, recommendations | `ProductPage.js` |
| **Shopping Cart** | Add/remove items, quantity adjustment, wholesale tier pricing, persistent across sessions | `CartPage.js`, `cartSlice.js` |
| **Wholesale Tier Pricing** | Dynamic price recalculation based on quantity thresholds | `cartSlice.js` L29-39 |
| **Coupon/Discount System** | Code input, API validation, discount application to order total | `CartPage.js`, `offerSlice.js` |
| **Multi-Step Checkout** | Cart → Shipping → Payment → Review → Place Order | `ShippingPage.js` → `PaymentPage.js` → `PlaceOrderPage.js` |
| **Order Placement** | Standard orders and bulk enquiry orders | `PlaceOrderPage.js` |
| **Payment Simulation** | Demo payment page with card number input and simulated processing | `DemoPaymentPage.js` |
| **Order Tracking** | Detailed order page with status, payment result, delivery status, items | `OrderPage.js` |
| **Order History** | Tabbed view with standard orders and enquiry orders | `MyOrdersPage.js` |
| **Product Reviews** | Star rating input, comment submission, review listing | `ReviewProductPage.js`, `ProductPage.js` |
| **Product Recommendations** | Same-category product suggestions on product detail page | `ProductPage.js` |
| **Search** | Keyword search across product name, brand, category, description | `Navbar.js`, `AllProductsPage.js` |
| **Category Browsing** | Category filter with dedicated URLs | `Navbar.js`, `AllProductsPage.js` |
| **Product-Specific Offers** | Display applicable offers on product detail page | `ProductPage.js` |
| **Item Return Requests** | Per-item return request with reason | `OrderPage.js` |
| **Location/Address Management** | Address input + GPS geolocation in navbar | `Navbar.js` |

---

### 2.6 Dashboard Development

| Skill | Implementation | File(s) |
|---|---|---|
| **Seller/Admin Dashboard** | Product CRUD with image upload, user management (admin), order management | `DashboardPage.js` (34 KB) |
| **Sales Dashboard** | Quotes Kanban, offer CRUD, live sheet, order history, analytics panels | `SalesDashboard.js` (48 KB) |
| **Support Dashboard** | Order tracking, ticket management, live chat, FAQ CRUD, user lookup, activity logs | `SupportDashboard.js` (59 KB) |
| **Kanban Board** | Column-based enquiry view by status (Pending/Quoted/Countered/Accepted/Rejected) | `SalesDashboard.js` |
| **CRUD Operations** | Create/Read/Update/Delete for Products, Offers, FAQs, Users | `DashboardPage.js`, `SalesDashboard.js`, `SupportDashboard.js` |
| **Image Upload** | Drag-and-drop file upload with `react-dropzone` for product images | `DashboardPage.js` |
| **Data Tables** | Sortable, filterable tables for orders, tickets, users, offers | All dashboards |
| **Analytics Panels** | Summary statistics with counts, totals, and status breakdowns | `SalesDashboard.js`, `SupportDashboard.js` |
| **Live Chat Console** | Agent-side chat interface to claim, respond, and close customer sessions | `SupportDashboard.js` |
| **Activity Log Viewer** | Recent activity feed with entity type, action, and performer details | `SupportDashboard.js` |
| **User Lookup** | Search and view user details and order history | `SupportDashboard.js` |
| **Role-Based Navigation** | Dashboard links shown based on user role (Seller, Sales, Support, Admin) | `Navbar.js` |

---

### 2.7 Real-Time Features

| Skill | Implementation | File(s) |
|---|---|---|
| **Socket.IO Client** | Singleton instance with manual connect/disconnect lifecycle | `utils/socket.js` |
| **Authentication-Driven Connection** | Socket connects on login, joins rooms by role, disconnects on logout | `App.js` L39-58 |
| **Room-Based Subscriptions** | Personal room, sales room, support room, chat room | `App.js` L43-45 |
| **Real-Time Notifications** | `newNotification` event updates bell badge and dropdown instantly | `NotificationDropdown.js` |
| **Live Order Updates** | `orderStatusChanged` refreshes order lists and detail pages | `MyOrdersPage.js` |
| **Live Enquiry Updates** | `newEnquiry`, `enquiryStatusChanged`, `quoteCounterProposed` update Sales Kanban | `SalesDashboard.js` |
| **Live Quote Updates** | `quoteUpdated`, `quoteStatusChanged` update customer's My Orders | `MyOrdersPage.js` |
| **Live Chat Messaging** | `newChatMessage` for real-time message delivery in chat sessions | `SupportDashboard.js`, `ContactSupportPage.js` |
| **Chat Escalation Alerts** | `newChatEscalation` notifies support agents of waiting customers | `SupportDashboard.js` |
| **Offer Updates** | `offerListUpdated` refreshes offer displays across the site | `SalesDashboard.js`, `HomePage.js` |
| **Toast on Socket Events** | Real-time toast notifications for important events (new orders, new quotes, etc.) | `Navbar.js` |

---

### 2.8 Form Handling & Validation

| Skill | Implementation | File(s) |
|---|---|---|
| **Controlled Form Inputs** | All forms use React state with `value` + `onChange` | All form pages |
| **Multi-Step Forms** | Checkout flow with navigation between shipping → payment → review | Checkout pages |
| **Form Pre-Population** | Profile and shipping forms pre-filled from existing data | `ProfilePage.js`, `ShippingPage.js` |
| **Client-Side Validation** | Required field checks, password matching, email format | `RegisterPage.js`, `ResetPasswordPage.js` |
| **Server-Side Error Display** | API error messages displayed to users via toasts or inline | All form pages |
| **File Upload Forms** | Image upload with preview for product creation | `DashboardPage.js` |
| **Dynamic Form Fields** | Enquiry forms with variable product items | `PlaceOrderPage.js` |
| **Inline Editing** | In-table editing for offers, FAQs, and tickets | `SalesDashboard.js`, `SupportDashboard.js` |

---

### 2.9 Search & Filtering

| Skill | Implementation | File(s) |
|---|---|---|
| **Keyword Search** | Search bar in navbar with URL-based keyword routing | `Navbar.js`, `AllProductsPage.js` |
| **Category Filtering** | Category mega-menu with direct navigation to filtered results | `Navbar.js` L13-21 |
| **URL-Based Filters** | Search keywords and categories encoded in URL params | `AllProductsPage.js` |
| **Server-Side Search** | Multi-field regex search on backend for relevance | `productController.js` L10-18 |
| **Paginated Results** | Client-side pagination controls synced with server pagination | `AllProductsPage.js` |
| **Dashboard Filters** | Status filters, date filters, and search within dashboards | `SalesDashboard.js`, `SupportDashboard.js` |

---

### 2.10 Chatbot Integration

| Skill | Implementation | File(s) |
|---|---|---|
| **Floating Chat Widget** | Collapsible chat bubble on all pages | `Chatbot.js` |
| **Keyword-Based Bot** | Pattern matching for 10+ construction-related topics | `Chatbot.js` L11-55 |
| **Human Escalation** | "Talk to Agent" button to escalate to live support | `Chatbot.js` |
| **Bot Response Categories** | Cement, steel, orders, quotes, machinery, returns, bulk, delivery, payment, warranty | `Chatbot.js` |
| **Chat History** | In-memory message history with scroll-to-bottom | `Chatbot.js` |

---

### 2.11 Data Export

| Skill | Implementation | File(s) |
|---|---|---|
| **Excel Export** | `xlsx` library for exporting sales data to `.xlsx` files | `SalesDashboard.js` |
| **Formatted Spreadsheets** | Structured export with order details, customer info, and pricing | `SalesDashboard.js` |

---

## 3. Full-Stack Integration Skills

| Skill | Implementation |
|---|---|
| **REST API Consumption** | Axios-based HTTP client with Bearer token authentication headers |
| **Redux-Axios Integration** | `createAsyncThunk` wraps Axios calls with automatic loading/error state management |
| **WebSocket Integration** | Socket.IO client connects to same-origin server for real-time features |
| **Proxy Configuration** | Client `package.json` proxy to `http://localhost:5000` for development API calls |
| **Production Build Serving** | Express serves React build output as static files in production |
| **Shared Authentication** | JWT token stored in localStorage, attached as Bearer token on every API call |
| **Cross-Cutting Notifications** | Server creates notification → emits socket event → client updates Redux store → UI reflects |
| **Image URL Resolution** | `getImageUrl()` utility resolves paths differently in development vs production |
| **Environment Variables** | Server: `.env` with dotenv / Client: `REACT_APP_*` env vars |
| **Concurrent Development** | Root package script runs client dev server + server nodemon simultaneously |

---

## 4. DevOps & Tooling Skills

| Skill | Implementation |
|---|---|
| **Monorepo Structure** | Root `package.json` orchestrating `client/` and `server/` sub-projects |
| **Concurrent Execution** | `concurrently` npm package for parallel process management |
| **Auto-Restart (nodemon)** | Server auto-restarts on file changes during development |
| **Git Version Control** | `.gitignore` configured for `node_modules`, environment files, and build artifacts |
| **Database Seeding** | Automated seed script with realistic test data |
| **CLI Admin Scripts** | Role promotion script for user management without UI |
| **PostCSS Pipeline** | TailwindCSS + Autoprefixer processing pipeline |
| **React Build Tooling** | `react-scripts` (Create React App) for build, test, and development |

---

## 5. Domain-Specific Skills

| Skill | Description |
|---|---|
| **Construction Material Catalog** | 10 product categories specific to construction industry: Cement, Steel, Sand & Aggregates, Bricks & Blocks, Tiles & Flooring, Paints & Coatings, Pipes & Fittings, Electrical Supplies, Tools & Safety, Machinery & Equipment |
| **B2B Wholesale Pricing** | Tiered pricing model for bulk purchases with automatic price calculation |
| **Bulk Enquiry System** | Enterprise-level quote request and negotiation workflow for large orders |
| **Multi-Party Negotiation** | Bidirectional counter-offer system between customers and sales team |
| **Support Operations** | Comprehensive support infrastructure with tickets, live chat, FAQs, and audit trails |
| **Sales Pipeline Management** | Kanban-based enquiry tracking with history, analytics, and Excel export |
| **Order Lifecycle Management** | Full lifecycle from placement through payment, delivery, returns, cancellations, and refunds |
| **Activity Audit Trail** | Regulatory-grade activity logging for all order modifications |
| **Indian Currency (₹)** | All pricing displayed in Indian Rupees with locale-aware formatting |
| **Multi-Role Operations** | Platform supports 5 distinct user personas with dedicated interfaces and permissions |

---

> **This document catalogs every technical skill and capability implemented across both the frontend and backend of the BuildBazar platform.**
