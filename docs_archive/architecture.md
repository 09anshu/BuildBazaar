# BuildBazar — Full Architecture Document

> **Last Updated:** August 2026  
> **Project:** BuildBazar (Construction Equipment E-Commerce Platform)  
> **Repository Root:** `construction_equip/`

---

## Table of Contents

1. [High-Level Overview](#1-high-level-overview)
2. [Technology Stack](#2-technology-stack)
3. [Project Structure](#3-project-structure)
4. [Backend Architecture](#4-backend-architecture)
   - 4.1 [Entry Point & Server Setup](#41-entry-point--server-setup)
   - 4.2 [Database & Configuration](#42-database--configuration)
   - 4.3 [Data Models (Mongoose Schemas)](#43-data-models-mongoose-schemas)
   - 4.4 [API Routes & Controllers](#44-api-routes--controllers)
   - 4.5 [Middleware](#45-middleware)
   - 4.6 [Real-Time Layer (Socket.IO)](#46-real-time-layer-socketio)
   - 4.7 [File Uploads](#47-file-uploads)
   - 4.8 [Scripts & Seed Data](#48-scripts--seed-data)
5. [Frontend Architecture](#5-frontend-architecture)
   - 5.1 [React Application Bootstrap](#51-react-application-bootstrap)
   - 5.2 [Routing Map](#52-routing-map)
   - 5.3 [State Management (Redux Toolkit)](#53-state-management-redux-toolkit)
   - 5.4 [Pages](#54-pages)
   - 5.5 [Reusable Components](#55-reusable-components)
   - 5.6 [Utilities](#56-utilities)
   - 5.7 [Styling](#57-styling)
6. [Role-Based Access Control (RBAC)](#6-role-based-access-control-rbac)
7. [Real-Time Event Map](#7-real-time-event-map)
8. [API Endpoint Reference](#8-api-endpoint-reference)
9. [Notification System](#9-notification-system)
10. [Enquiry & Negotiation Pipeline](#10-enquiry--negotiation-pipeline)
11. [Deployment & Environment](#11-deployment--environment)
12. [Entity-Relationship Diagram](#12-entity-relationship-diagram)

---

## 1. High-Level Overview

BuildBazar is a **full-stack MERN** (MongoDB, Express, React, Node.js) e-commerce platform specializing in **construction materials and equipment**. It supports five distinct user roles — Customer, Seller, Sales, Support, and Admin — with dedicated dashboards, a real-time notification system via Socket.IO, a complete order lifecycle (including bulk enquiry negotiation), a support ticket/live chat system, and promotional offer management.

```
┌──────────────────────────────────────────────────────────────────┐
│                          CLIENT (React)                          │
│  React 19 · Redux Toolkit · React Router 7 · TailwindCSS 3      │
│  Socket.IO Client · Framer Motion · Lucide React · Axios        │
├──────────────────────────────────────────────────────────────────┤
│                   HTTP (REST)  │  WebSocket (Socket.IO)          │
├──────────────────────────────────────────────────────────────────┤
│                         SERVER (Express 5)                       │
│  Node.js · Express 5 · Mongoose 9 · JWT · bcryptjs · multer     │
│  Socket.IO · Morgan · express-async-handler                     │
├──────────────────────────────────────────────────────────────────┤
│                       DATABASE (MongoDB)                         │
│  Collections: Users, Products, Orders, Notifications, Offers,   │
│  Tickets, FAQs, ActivityLogs, ChatSessions                      │
└──────────────────────────────────────────────────────────────────┘
```

---

## 2. Technology Stack

### Backend

| Technology | Version | Purpose |
|---|---|---|
| Node.js | latest | Runtime |
| Express | 5.2.1 | Web framework |
| Mongoose | 9.3.3 | MongoDB ODM |
| Socket.IO | 4.8.3 | Real-time WebSocket communication |
| JSON Web Token | 9.0.3 | Authentication tokens |
| bcryptjs | 3.0.3 | Password hashing |
| multer | 2.1.1 | Image file uploads |
| dotenv | 17.3.1 | Environment variables |
| morgan | 1.10.1 | HTTP request logging (dev) |
| express-async-handler | 1.2.0 | Async error handling |
| validator | 13.15.26 | Input validation |
| nodemon | 3.1.14 | Dev auto-reload |
| concurrently | 9.2.1 | Run client & server in parallel |

### Frontend

| Technology | Version | Purpose |
|---|---|---|
| React | 19.2.4 | UI library |
| React Router DOM | 7.13.2 | Client-side routing |
| Redux Toolkit | 2.11.2 | Global state management |
| React Redux | 9.2.0 | React-Redux bindings |
| Axios | 1.14.0 | HTTP client |
| Socket.IO Client | 4.8.3 | Real-time communication |
| TailwindCSS | 3.4.19 | Utility-first CSS framework |
| Framer Motion | 12.38.0 | Animations & transitions |
| Lucide React | 1.7.0 | Icon library |
| React Dropzone | 15.0.0 | File upload drag & drop |
| react-rating-stars-component | 2.2.0 | Star rating input |
| xlsx | 0.18.5 | Excel export (Sales dashboard) |
| PostCSS | 8.5.13 | CSS processing |
| Autoprefixer | 10.5.0 | CSS vendor prefixing |

---

## 3. Project Structure

```
construction_equip/
├── package.json                 # Root: concurrently runs client + server
├── .gitignore
├── README.md
│
├── server/                      # ── BACKEND ──
│   ├── .env                     # Environment variables
│   ├── package.json             # Server dependencies
│   ├── server.js                # Express + Socket.IO entry point
│   ├── seed.js                  # Database seeder (products + users)
│   ├── config/
│   │   └── db.js                # MongoDB connection (Mongoose)
│   ├── models/
│   │   ├── User.js              # User schema (5 roles)
│   │   ├── Product.js           # Product + Review + WholesaleTier schemas
│   │   ├── Order.js             # Order schema (standard + enquiry)
│   │   ├── Notification.js      # Notification schema
│   │   ├── Offer.js             # Promotional offer schema
│   │   ├── Ticket.js            # Support ticket schema
│   │   ├── FAQ.js               # FAQ schema
│   │   ├── ChatSession.js       # Live chat session schema
│   │   └── ActivityLog.js       # Audit trail schema
│   ├── controllers/
│   │   ├── userController.js    # Auth, CRUD, password reset
│   │   ├── productController.js # Products, reviews, recommendations
│   │   ├── orderController.js   # Orders, enquiries, negotiation, refunds
│   │   ├── notificationController.js # Notification CRUD + socket emit
│   │   ├── offerController.js   # Offers, coupon validation
│   │   ├── ticketController.js  # Support tickets + messaging
│   │   ├── faqController.js     # FAQ management
│   │   ├── chatSessionController.js  # Live chat lifecycle
│   │   └── activityLogController.js  # Activity logging + retrieval
│   ├── routes/
│   │   ├── userRoutes.js
│   │   ├── productRoutes.js
│   │   ├── orderRoutes.js
│   │   ├── uploadRoutes.js
│   │   ├── notificationRoutes.js
│   │   ├── offerRoutes.js
│   │   ├── ticketRoutes.js
│   │   ├── faqRoutes.js
│   │   ├── chatSessionRoutes.js
│   │   └── activityLogRoutes.js
│   ├── middleware/
│   │   └── authMiddleware.js    # JWT protect + 7 role guards
│   ├── scripts/
│   │   └── promoteUser.js       # CLI script to change user roles
│   └── uploads/                 # Product images (multer destination)
│
├── client/                      # ── FRONTEND ──
│   ├── package.json             # Client dependencies
│   ├── tailwind.config.js       # Tailwind custom theme
│   ├── postcss.config.js        # PostCSS plugins
│   ├── public/                  # Static assets
│   ├── build/                   # Production build output
│   └── src/
│       ├── index.js             # ReactDOM root + Redux Provider
│       ├── App.js               # Router + Socket.IO bootstrap + Layout
│       ├── App.css              # Global CSS overrides
│       ├── index.css            # Tailwind @imports
│       ├── components/
│       │   ├── Navbar.js        # Navigation, search, location, categories
│       │   ├── Footer.js        # Footer with links and info
│       │   ├── Chatbot.js       # AI chatbot widget (keyword-based)
│       │   ├── ProductCard.js   # Product card component
│       │   └── NotificationDropdown.js  # Real-time notification bell
│       ├── pages/
│       │   ├── HomePage.js             # Landing page + featured products
│       │   ├── AllProductsPage.js      # Product listing + search + filters
│       │   ├── ProductPage.js          # Product detail + reviews + offers
│       │   ├── CartPage.js             # Shopping cart + coupon input
│       │   ├── ShippingPage.js         # Shipping address form
│       │   ├── PaymentPage.js          # Payment method selection
│       │   ├── PlaceOrderPage.js       # Order review + place order
│       │   ├── DemoPaymentPage.js      # Demo payment simulation
│       │   ├── PaymentSuccessPage.js   # Payment confirmation
│       │   ├── OrderPage.js            # Order details + status
│       │   ├── MyOrdersPage.js         # Customer order history + enquiries
│       │   ├── LoginPage.js            # Login form
│       │   ├── RegisterPage.js         # Registration form
│       │   ├── ForgotPasswordPage.js   # Password reset request
│       │   ├── ResetPasswordPage.js    # Password reset with token
│       │   ├── ProfilePage.js          # User profile management
│       │   ├── DashboardPage.js        # Seller/Admin dashboard
│       │   ├── SalesDashboard.js       # Sales team dashboard (48KB)
│       │   ├── SupportDashboard.js     # Support team dashboard (58KB)
│       │   ├── ReviewProductPage.js    # Write product review
│       │   ├── ContactPage.js            # Dedicated contact page with modal
│       │   ├── ContactSupportPage.js   # Customer support contact
│       │   └── InfoPage.js             # Static info pages (about, FAQ, etc.)
│       ├── store/
│       │   ├── index.js                # Redux store configuration
│       │   └── slices/
│       │       ├── authSlice.js        # Authentication state
│       │       ├── productSlice.js     # Product listing/details state
│       │       ├── cartSlice.js        # Cart + coupon state
│       │       ├── orderSlice.js       # Order creation/details state
│       │       ├── notificationSlice.js # Notification state
│       │       └── offerSlice.js       # Offer management state
│       └── utils/
│           ├── socket.js               # Socket.IO client instance
│           └── getImageUrl.js          # Image URL resolver
```

---

## 4. Backend Architecture

### 4.1 Entry Point & Server Setup

**File:** `server/server.js`

The server bootstraps in this order:

1. **Environment Config** — `dotenv.config()` loads `.env` variables
2. **Database Connection** — `connectDB()` establishes MongoDB connection
3. **Express App** — Creates Express instance with JSON body parsing and CORS
4. **Morgan Logger** — Enabled in development mode for HTTP request logging
5. **Route Mounting** — 10 route modules mounted under `/api/*`
6. **Static Files** — `uploads/` directory served at `/uploads`
7. **Production Mode** — Serves React build from `client/build` in production
8. **Error Middleware** — Global error handler with stack traces in dev
9. **HTTP Server + Socket.IO** — Creates HTTP server, attaches Socket.IO with CORS
10. **Socket.IO Middleware** — Injects `io` instance into every request via `req.io` and `global.io`
11. **Socket Events** — Handles `joinRoom`, `joinSalesRoom`, `joinSupportRoom`, `joinChatRoom`, `disconnect`

### 4.2 Database & Configuration

**File:** `server/config/db.js`

- Uses Mongoose to connect to MongoDB
- Connection string from `MONGO_URI` env variable
- Default: `mongodb://localhost:27017/construction_equip`
- Exits process on connection failure

**Environment Variables (.env):**

| Variable | Default | Description |
|---|---|---|
| `PORT` | `5000` | Server port |
| `MONGO_URI` | `mongodb://localhost:27017/construction_equip` | MongoDB connection string |
| `JWT_SECRET` | `your_jwt_secret_key_here` | JWT signing secret |
| `NODE_ENV` | `development` | Environment mode |
| `CLIENT_ORIGIN` | `http://localhost:3000` | CORS origin for Socket.IO |

### 4.3 Data Models (Mongoose Schemas)

#### User (`models/User.js`)

| Field | Type | Constraints | Notes |
|---|---|---|---|
| `name` | String | required | |
| `email` | String | required, unique | |
| `password` | String | required | Hashed with bcryptjs (salt 10) |
| `role` | String | enum: `customer`, `seller`, `admin`, `sales`, `support` | Default: `customer` |
| `address` | Object | `{street, city, state, zipCode, country}` | Optional |
| `phone` | String | | Optional |
| `resetPasswordToken` | String | | SHA-256 hashed token |
| `resetPasswordExpire` | Date | | 1 hour expiry |

**Methods:**
- `matchPassword(enteredPassword)` — Compares plain password with hash
- **Pre-save hook** — Auto-hashes password on modification

---

#### Product (`models/Product.js`)

| Field | Type | Constraints | Notes |
|---|---|---|---|
| `user` | ObjectId → User | required | Seller who created it |
| `name` | String | required | |
| `image` | String | required | URL or upload path |
| `brand` | String | required | |
| `category` | String | required | |
| `description` | String | required | |
| `reviews` | [ReviewSchema] | | Embedded subdocuments |
| `rating` | Number | required, default: 0 | Calculated average |
| `numReviews` | Number | required, default: 0 | |
| `price` | Number | required, default: 0 | Base retail price |
| `wholesaleTiers` | [{minQuantity, price}] | | Tiered bulk pricing |
| `countInStock` | Number | required, default: 0 | |
| `isFeatured` | Boolean | default: false | Homepage featuring |

**Review Sub-Schema:**
- `name` (String, required)
- `rating` (Number, required)
- `comment` (String, required)
- `user` (ObjectId → User, required)
- `timestamps: true`

---

#### Order (`models/Order.js`)

| Field | Type | Constraints | Notes |
|---|---|---|---|
| `user` | ObjectId → User | required | Customer who placed it |
| `orderType` | String | enum: `standard`, `enquiry` | Default: `standard` |
| `enquiryStatus` | String | enum: `pending`, `quoted`, `accepted`, `rejected`, `countered` | Default: `pending` |
| `customNotes` | String | | Enquiry notes from customer |
| `negotiationNotes` | String | | Sales notes during negotiation |
| `counterPrice` | Number | | Counter-offer price |
| `orderItems` | Array | | Items with return tracking |
| `shippingAddress` | Object | `{address, city, postalCode, country}` | All required |
| `paymentMethod` | String | required | |
| `paymentResult` | Object | `{id, status, update_time, email_address}` | |
| `itemsPrice` | Number | required, default: 0 | |
| `taxPrice` | Number | required, default: 0 | |
| `shippingPrice` | Number | required, default: 0 | |
| `totalPrice` | Number | required, default: 0 | |
| `isPaid` | Boolean | required, default: false | |
| `paidAt` | Date | | |
| `isDelivered` | Boolean | required, default: false | |
| `deliveredAt` | Date | | |
| `isCancelled` | Boolean | default: false | |
| `cancelReason` | String | | |
| `cancelledAt` | Date | | |
| `cancelledBy` | ObjectId → User | | |
| `refundStatus` | String | enum: `none`, `requested`, `processed`, `rejected` | Default: `none` |
| `refundAmount` | Number | default: 0 | |
| `refundedAt` | Date | | |
| `refundedBy` | ObjectId → User | | |

**Order Item Sub-Schema:**
- `name`, `qty`, `image`, `price` (all required)
- `product` (ObjectId → Product, required)
- `returnStatus` (enum: `none`, `requested`, `approved`, `rejected`, default: `none`)
- `returnReason` (String)

---

#### Notification (`models/Notification.js`)

| Field | Type | Constraints |
|---|---|---|
| `user` | ObjectId → User | required, indexed |
| `type` | String | enum: `order_placed`, `order_paid`, `order_delivered`, `quote_received`, `quote_counter_proposed`, `price_drop`, `welcome`, `general` |
| `title` | String | required |
| `message` | String | required |
| `link` | String | Optional navigation URL |
| `isRead` | Boolean | default: false |

---

#### Offer (`models/Offer.js`)

| Field | Type | Constraints |
|---|---|---|
| `title` | String | required |
| `discountCode` | String | unique, sparse |
| `discountPercent` | Number | required |
| `isActive` | Boolean | default: true |
| `validFrom` | Date | required, default: now |
| `validUntil` | Date | required, default: 7 days from now |
| `createdBy` | ObjectId → User | required |
| `applicableProducts` | [ObjectId → Product] | Empty array = site-wide |

---

#### Ticket (`models/Ticket.js`)

| Field | Type | Constraints |
|---|---|---|
| `user` | ObjectId → User | required |
| `order` | ObjectId → Order | optional |
| `subject` | String | required |
| `description` | String | required |
| `status` | String | enum: `Open`, `In Progress`, `Closed`, default: `Open` |
| `messages` | [{sender → User, content, createdAt}] | Thread of messages |

---

#### FAQ (`models/FAQ.js`)

| Field | Type | Constraints |
|---|---|---|
| `question` | String | required |
| `answer` | String | required |
| `category` | String | enum: `General`, `Orders`, `Payments`, `Shipping`, `Returns`, `Account`, `Sellers`, `Other` |
| `isPublished` | Boolean | default: true |
| `createdBy` | ObjectId → User | |

---

#### ChatSession (`models/ChatSession.js`)

| Field | Type | Constraints |
|---|---|---|
| `user` | ObjectId → User | required |
| `assignedAgent` | ObjectId → User | default: null |
| `status` | String | enum: `bot`, `waiting`, `active`, `closed`, default: `bot` |
| `messages` | [{sender (user/bot/agent), senderId → User, content, createdAt}] | |

---

#### ActivityLog (`models/ActivityLog.js`)

| Field | Type | Constraints |
|---|---|---|
| `entityType` | String | enum: `Order`, `Ticket`, `User`, `FAQ` |
| `entityId` | ObjectId | required |
| `action` | String | required |
| `details` | String | |
| `performedBy` | ObjectId → User | required |

**Index:** `{ entityType: 1, entityId: 1 }` for efficient lookups

---

### 4.4 API Routes & Controllers

#### User Routes (`/api/users`)

| Method | Endpoint | Controller | Access | Description |
|---|---|---|---|---|
| `POST` | `/` | `registerUser` | Public | Register as customer/seller |
| `GET` | `/` | `getUsers` | Support/Admin | List all users |
| `POST` | `/admin-create` | `adminCreateUser` | Admin | Create user with any role |
| `POST` | `/login` | `authUser` | Public | Login & get JWT |
| `POST` | `/forgot-password` | `forgotPassword` | Public | Generate reset token |
| `PUT` | `/reset-password/:token` | `resetPassword` | Public | Reset password with token |
| `GET` | `/profile` | `getUserProfile` | Authenticated | Get own profile |
| `PUT` | `/profile` | `updateUserProfile` | Authenticated | Update own profile |
| `DELETE` | `/:id` | `deleteUser` | Admin | Delete user |
| `GET` | `/:id` | `getUserById` | Support/Admin | Get user by ID |
| `PUT` | `/:id` | `updateUser` | Admin | Update user role/info |

---

#### Product Routes (`/api/products`)

| Method | Endpoint | Controller | Access | Description |
|---|---|---|---|---|
| `GET` | `/` | `getProducts` | Public | List products (paginated, searchable) |
| `POST` | `/` | `createProduct` | Seller/Admin | Create product |
| `GET` | `/seller` | `getSellerProducts` | Seller | Get seller's own products |
| `GET` | `/top` | `getTopProducts` | Public | Top 3 rated products |
| `GET` | `/:id/recommendations` | `getRecommendations` | Public | Same-category products (max 4) |
| `GET` | `/:id` | `getProductById` | Public | Get product details |
| `DELETE` | `/:id` | `deleteProduct` | Seller (owner)/Admin | Delete product |
| `PUT` | `/:id` | `updateProduct` | Seller (owner)/Admin | Update product |
| `POST` | `/:id/reviews` | `createProductReview` | Authenticated | Add review (one per user) |

**Search:** Multi-field regex search across `name`, `brand`, `category`, `description`  
**Pagination:** `pageSize` (default: 12) and `pageNumber` query params

---

#### Order Routes (`/api/orders`)

| Method | Endpoint | Controller | Access | Description |
|---|---|---|---|---|
| `POST` | `/` | `addOrderItems` | Authenticated | Create standard order |
| `GET` | `/` | `getOrders` | Admin | List all orders |
| `GET` | `/enquiries` | `getEnquiries` | Staff | Get all enquiry orders |
| `POST` | `/enquiry` | `createEnquiry` | Authenticated | Create bulk enquiry |
| `GET` | `/sales-history` | `getSalesHistory` | Sales/Admin | Full sales pipeline history |
| `GET` | `/sales-closed` | `getSalesClosedOrders` | Sales/Admin | Won deals from pipeline |
| `GET` | `/standard` | `getStandardOrders` | Support/Admin | Standard orders for tracking |
| `GET` | `/myorders` | `getMyOrders` | Authenticated | Customer's own orders |
| `GET` | `/:id` | `getOrderById` | Authenticated | Order details |
| `PUT` | `/:id/pay` | `updateOrderToPaid` | Authenticated | Mark as paid |
| `PUT` | `/:id/deliver` | `updateOrderToDelivered` | Staff | Mark as delivered |
| `PUT` | `/:id/quote` | `quoteEnquiry` | Sales | Provide quote price |
| `PUT` | `/:id/counter` | `proposeCounter` | Authenticated (owner) | Customer counter-offer |
| `PUT` | `/:id/counter-by-sales` | `salesProposeCounter` | Sales | Sales counter-offer |
| `PUT` | `/:id/accept-counter` | `acceptCounterBySales` | Sales | Accept customer counter |
| `PUT` | `/:id/decline-counter` | `declineCounterBySales` | Sales | Decline customer counter |
| `PUT` | `/:id/reject` | `rejectEnquiry` | Sales | Reject enquiry |
| `PUT` | `/:id/accept-quote` | `acceptQuote` | Authenticated (owner) | Customer accepts quote |
| `PUT` | `/:id/return-item` | `requestItemReturn` | Authenticated (owner) | Request item return |
| `PUT` | `/:id/cancel` | `cancelOrder` | Support/Admin | Cancel order |
| `PUT` | `/:id/refund` | `processRefund` | Support/Admin | Process refund |
| `PUT` | `/:id/update-address` | `updateShippingAddress` | Support/Admin | Update shipping address |

---

#### Notification Routes (`/api/notifications`)

| Method | Endpoint | Controller | Access | Description |
|---|---|---|---|---|
| `GET` | `/` | `getMyNotifications` | Authenticated | Get own notifications (latest 20) |
| `GET` | `/unread-count` | `getUnreadCount` | Authenticated | Count unread notifications |
| `PUT` | `/read-all` | `markAllAsRead` | Authenticated | Mark all as read |
| `PUT` | `/:id/read` | `markAsRead` | Authenticated | Mark one as read |

---

#### Offer Routes (`/api/offers`)

| Method | Endpoint | Controller | Access | Description |
|---|---|---|---|---|
| `GET` | `/` | `getOffers` | Public | Active, valid offers |
| `POST` | `/` | `createOffer` | Sales/Admin | Create offer |
| `GET` | `/all` | `getAllOffers` | Sales/Admin | All offers (including inactive) |
| `POST` | `/validate` | `validateCoupon` | Public | Validate discount code |
| `GET` | `/product/:productId` | `getOffersByProduct` | Public | Offers for a product |
| `PUT` | `/:id` | `updateOffer` | Sales/Admin | Update offer |
| `DELETE` | `/:id` | `deleteOffer` | Sales/Admin | Delete offer |

---

#### Ticket Routes (`/api/tickets`)

| Method | Endpoint | Controller | Access | Description |
|---|---|---|---|---|
| `POST` | `/` | `createTicket` | Authenticated | Create support ticket |
| `GET` | `/` | `getTickets` | Support/Admin | Get all tickets |
| `GET` | `/my-tickets` | `getMyTickets` | Authenticated | Customer's own tickets |
| `GET` | `/:id` | `getTicketById` | Authenticated | Ticket details with messages |
| `POST` | `/:id/messages` | `addTicketMessage` | Authenticated | Add message to ticket |
| `PUT` | `/:id/status` | `updateTicketStatus` | Support/Admin | Update ticket status |

---

#### FAQ Routes (`/api/faqs`)

| Method | Endpoint | Controller | Access | Description |
|---|---|---|---|---|
| `GET` | `/` | `getFAQs` | Public | Published FAQs |
| `POST` | `/` | `createFAQ` | Support/Admin | Create FAQ |
| `GET` | `/all` | `getAllFAQs` | Support/Admin | All FAQs (including unpublished) |
| `PUT` | `/:id` | `updateFAQ` | Support/Admin | Update FAQ |
| `DELETE` | `/:id` | `deleteFAQ` | Support/Admin | Delete FAQ |

---

#### Chat Session Routes (`/api/chat-sessions`)

| Method | Endpoint | Controller | Access | Description |
|---|---|---|---|---|
| `POST` | `/` | `createChatSession` | Authenticated | Create/resume chat session |
| `GET` | `/` | `getChatSessions` | Support/Admin | Active chat sessions |
| `GET` | `/history` | `getChatHistory` | Support/Admin | Closed chat sessions (last 50) |
| `GET` | `/:id` | `getChatSessionById` | Authenticated | Chat session details |
| `PUT` | `/:id/escalate` | `escalateToHuman` | Authenticated | Escalate bot → waiting |
| `PUT` | `/:id/claim` | `claimChatSession` | Support/Admin | Agent claims session |
| `POST` | `/:id/messages` | `addChatMessage` | Authenticated | Send message |
| `PUT` | `/:id/close` | `closeChatSession` | Support/Admin | Close chat session |

---

#### Activity Log Routes (`/api/activity-logs`)

| Method | Endpoint | Controller | Access | Description |
|---|---|---|---|---|
| `GET` | `/` | `getAllRecentLogs` | Support/Admin | Last 100 activity logs |
| `GET` | `/:entityType/:entityId` | `getActivityLogs` | Support/Admin | Logs for specific entity |

---

#### Upload Routes (`/api/upload`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/` | Public (file) | Upload image (jpg/jpeg/png) via multer |

---

### 4.5 Middleware

**File:** `server/middleware/authMiddleware.js`

| Middleware | Logic | Used By |
|---|---|---|
| `protect` | Extracts Bearer JWT, verifies with `JWT_SECRET`, loads user from DB (sans password), sets `req.user` | All protected routes |
| `admin` | `req.user.role === 'admin'` | Admin-only endpoints |
| `seller` | `role === 'seller'` OR `role === 'admin'` | Product management |
| `sales` | `role === 'sales'` OR `role === 'admin'` | Enquiry/offer management |
| `support` | `role === 'support'` OR `role === 'admin'` | Ticket/chat management |
| `supportOrAdmin` | `role === 'support'` OR `role === 'admin'` | Order tracking, user lookup |
| `staff` | `role === 'admin'` OR `role === 'sales'` OR `role === 'support'` | Cross-department actions |

---

### 4.6 Real-Time Layer (Socket.IO)

Socket.IO is initialized on the same HTTP server as Express. The `io` instance is exposed via:
- `req.io` — Injected into every Express request via middleware
- `global.io` — Global reference for use in controllers/helpers

**Socket Rooms:**

| Room | Joined By | Purpose |
|---|---|---|
| `{userId}` | Individual user on login | Personal notifications, order updates |
| `sales` | Sales role users | Enquiry alerts, pipeline updates |
| `support` | Support role users | Chat escalations, ticket alerts |
| `chat_{sessionId}` | Chat participants | Real-time chat messaging |

---

### 4.7 File Uploads

**File:** `server/routes/uploadRoutes.js`

- Uses **multer** with disk storage
- Destination: `server/uploads/`
- Filename format: `{fieldname}-{timestamp}{extension}`
- Allowed types: `.jpg`, `.jpeg`, `.png` (validated by both extension and MIME type)
- Returns the file path as a string (e.g., `/uploads/image-1722808800000.jpg`)
- Static serving: `app.use('/uploads', express.static(...))`

---

### 4.8 Scripts & Seed Data

**`server/seed.js`:**
- Seeds the database with sample products across categories: Cement, Steel, Sand & Aggregates, Bricks & Blocks, Tiles & Flooring, Paints & Coatings, Pipes & Fittings, Electrical Supplies, Tools & Safety, Machinery & Equipment
- Creates test users (customer, seller, admin, sales, support)
- Products include wholesale tier pricing

**`server/scripts/promoteUser.js`:**
- CLI script: `node scripts/promoteUser.js <email> <role>`
- Directly updates a user's role in the database
- Useful for promoting users to staff roles (sales, support, admin)

---

## 5. Frontend Architecture

### 5.1 React Application Bootstrap

**`client/src/index.js`:**
- Wraps `<App>` with `<Provider store={store}>` for Redux
- Uses `ReactDOM.createRoot` (React 19 API)

**`client/src/App.js`:**
- Initializes Socket.IO on user login:
  - Connects socket and joins personal room (`joinRoom`)
  - Sales users join `sales` room
  - Support users join `support` room
  - Disconnects on logout
- Layout: `<Navbar>` → `<Routes>` → `<Footer>` → `<Chatbot>` → `<ToastContainer>`

### 5.2 Routing Map

| Path | Component | Auth Required | Description |
|---|---|---|---|
| `/` | `HomePage` | No | Landing page |
| `/product/:id` | `ProductPage` | No | Product detail |
| `/product/:id/review` | `ReviewProductPage` | Yes | Write review |
| `/cart` | `CartPage` | No | Shopping cart |
| `/login` | `LoginPage` | No | Login |
| `/register` | `RegisterPage` | No | Registration |
| `/forgot-password` | `ForgotPasswordPage` | No | Password reset request |
| `/reset-password/:token` | `ResetPasswordPage` | No | Password reset |
| `/shipping` | `ShippingPage` | Yes | Shipping form |
| `/payment` | `PaymentPage` | Yes | Payment method |
| `/demo-payment` | `DemoPaymentPage` | Yes | Demo payment simulation |
| `/payment-success` | `PaymentSuccessPage` | Yes | Payment confirmation |
| `/placeorder` | `PlaceOrderPage` | Yes | Order review & submit |
| `/order/:id` | `OrderPage` | Yes | Order details |
| `/dashboard` | `DashboardPage` | Yes (Seller/Admin) | Seller & Admin dashboard |
| `/profile` | `ProfilePage` | Yes | User profile |
| `/myorders` | `MyOrdersPage` | Yes | Order history + enquiries |
| `/sales/dashboard` | `SalesDashboard` | Yes (Sales) | Sales pipeline dashboard |
| `/support/dashboard` | `SupportDashboard` | Yes (Support) | Support operations dashboard |
| `/all-products` | `AllProductsPage` | No | Browse all products |
| `/search/:keyword` | `AllProductsPage` | No | Search results |
| `/category/:category` | `AllProductsPage` | No | Category filter |
| `/info/:slug` | `InfoPage` | No | Static info pages |
| `/contact-support` | `ContactSupportPage` | Yes | Contact support + tickets |

### 5.3 State Management (Redux Toolkit)

**Store:** `client/src/store/index.js`

6 Redux slices:

#### `authSlice`
| State | Type | Description |
|---|---|---|
| `userInfo` | Object/null | Current user (persisted to localStorage) |
| `loading` | Boolean | Auth operation in progress |
| `error` | String/null | Auth error message |

**Async Thunks:** `login`, `register`  
**Reducers:** `logout`, `clearAuthError`

---

#### `productSlice`
| State | Type | Description |
|---|---|---|
| `products` | Array | Product listing |
| `product` | Object | Single product detail (with reviews) |
| `loading` | Boolean | Loading state |
| `error` | String/null | Error message |
| `page` | Number | Current page |
| `pages` | Number | Total pages |
| `reviewResult` | Object | Review submission result |

**Async Thunks:** `listProducts`, `listProductDetails`, `createProductReview`  
**Reducers:** `resetReviewResult`

---

#### `cartSlice`
| State | Type | Description |
|---|---|---|
| `cartItems` | Array | Cart items (persisted to localStorage) |
| `shippingAddress` | Object | Shipping address (persisted) |
| `paymentMethod` | String | Default: `PayPal` |
| `appliedCoupon` | Object/null | Applied discount coupon (persisted) |

**Reducers:** `addToCart` (with wholesale tier price recalculation), `removeFromCart`, `saveShippingAddress`, `savePaymentMethod`, `clearCart`, `applyCoupon`, `removeCoupon`

---

#### `orderSlice`
| State | Type | Description |
|---|---|---|
| `order` | Object/null | Current order |
| `loading` | Boolean | Loading state |
| `success` | Boolean | Operation success flag |
| `error` | String/null | Error message |

**Async Thunks:** `createOrder`, `getOrderDetails`, `payOrder`  
**Reducers:** `resetOrder`

---

#### `notificationSlice`
| State | Type | Description |
|---|---|---|
| `items` | Array | Notification list |
| `unreadCount` | Number | Unread count |
| `loading` | Boolean | Loading state |
| `error` | String/null | Error message |

**Async Thunks:** `fetchNotifications`, `fetchUnreadCount`, `markNotificationRead`, `markAllNotificationsRead`  
**Reducers:** `clearNotifications`  
**Cross-slice:** Clears all state on `logout` action

---

#### `offerSlice`
| State | Type | Description |
|---|---|---|
| `offers` | Array | Offer list |
| `productOffers` | Array | Product-specific offers |
| `loading` | Boolean | Loading state |
| `error` | String/null | Error message |
| `successCreate` | Boolean | Create success flag |
| `successUpdate` | Boolean | Update success flag |
| `successDelete` | Boolean | Delete success flag |
| `validatingCoupon` | Boolean | Coupon validation in progress |
| `couponError` | String/null | Coupon error |
| `validatedCoupon` | Object/null | Validated coupon data |

**Async Thunks:** `fetchOffers`, `fetchAdminOffers`, `createOffer`, `updateOffer`, `deleteOffer`, `fetchProductOffers`, `validateCoupon`  
**Reducers:** `resetOfferStatus`

---

### 5.4 Pages

| Page | Size | Key Features |
|---|---|---|
| **HomePage** | 13 KB | Hero section, featured products carousel, category cards, offers marquee, promotions |
| **AllProductsPage** | 22 KB | Product grid with search, category filter, pagination, keyword/category from URL params |
| **ProductPage** | 21 KB | Product detail, image display, wholesale tiers, add-to-cart, reviews listing, recommendations, product-specific offers |
| **CartPage** | 10 KB | Cart items, quantity adjustments, wholesale pricing, coupon code input/validation, order summary |
| **ShippingPage** | 4 KB | Shipping address form (pre-filled from saved address) |
| **PaymentPage** | 5 KB | Payment method selection |
| **PlaceOrderPage** | 7 KB | Order summary, shipping/payment review, place order button, enquiry option |
| **DemoPaymentPage** | 8 KB | Simulated payment gateway for demo/testing |
| **PaymentSuccessPage** | 3 KB | Payment confirmation page with order link |
| **OrderPage** | 13 KB | Full order details, payment status, delivery status, item return requests |
| **MyOrdersPage** | 25 KB | Tabbed view (Orders + Enquiries), order status badges, enquiry negotiation (accept/counter quotes), real-time updates |
| **LoginPage** | 4 KB | Email/password login form |
| **RegisterPage** | 6 KB | Registration with role selection (customer/seller) |
| **ForgotPasswordPage** | 4 KB | Email input for password reset token generation |
| **ResetPasswordPage** | 4 KB | New password form with token validation |
| **ProfilePage** | 8 KB | Edit name, email, phone, address, password |
| **DashboardPage** | 34 KB | Seller/Admin dashboard — product management (CRUD with image upload), user management (admin), order management |
| **SalesDashboard** | 48 KB | Quotes Kanban board, offer management (CRUD), live sheet with Excel export, order history, analytics, real-time enquiry updates |
| **SupportDashboard** | 59 KB | Order tracking, ticket management, live chat, FAQ management, user lookup, activity logs, dashboard analytics |
| **ReviewProductPage** | 6 KB | Star rating input, comment form |
| **ContactSupportPage** | 14 KB | Support contact form, ticket creation, FAQ display, live chat initiation |
| **InfoPage** | 12 KB | Static info pages (About Us, Terms, Privacy, FAQ, Shipping, Returns) based on URL slug |

---

### 5.5 Reusable Components

| Component | File Size | Features |
|---|---|---|
| **Navbar** | 17 KB | Responsive nav with logo, search bar, category mega-menu (10 categories with icons), delivery location selector (address/GPS), cart badge, notification bell, user menu (role-based dashboard links), mobile drawer |
| **Footer** | 7 KB | Multi-column footer with navigation links, company info, contact details |
| **Chatbot** | 6 KB | Floating chat widget with keyword-based bot responses (cement, steel, orders, quotes, machinery, returns, bulk, delivery, payment, warranty), escalate to human agent button |
| **ProductCard** | 3 KB | Product image, name, brand, rating stars, price, wholesale tier indicator, add-to-cart |
| **NotificationDropdown** | 7 KB | Bell icon with unread badge, dropdown list with type-specific icons and colors, mark read, mark all read, real-time updates via Socket.IO |
| **AddToCartToast** | 1 KB | Custom pop-up notification component mirroring HTML design, tracking item addition to the cart and displaying checkmarks seamlessly |

---

### 5.6 Utilities

| Utility | Purpose |
|---|---|
| `utils/socket.js` | Singleton Socket.IO client instance. URL from `REACT_APP_SOCKET_URL` env var, defaults to `http://localhost:5000`. Auto-connect disabled. |
| `utils/getImageUrl.js` | Resolves image paths — returns as-is if HTTP URL, prepends API base URL for relative paths (`/uploads/...`) |

---

### 5.7 Styling

- **TailwindCSS 3.4** with custom configuration
- **Custom Theme Extensions:**
  - Colors: `amazon_blue` (light: `#232f3e`, default: `#131921`), `amazon_yellow` (`#febd69`), `light_bg` (`#f3f3f3`)
  - Animation: `marquee` (25s linear infinite horizontal scroll)
- **PostCSS + Autoprefixer** for CSS processing
- **Framer Motion** for page transitions and micro-animations
- **Lucide React** for consistent iconography
- **Current UI refresh**: the live navbar uses a dark industrial treatment with orange accents, compact outlined location/search/account/cart controls, and the homepage includes a construction hero plus a four-panel feature strip under the banner. Recently introduced glassmorphic UI elements on hero buttons and dynamic hover interactions (arrow shift) for cart links.
- **Card treatment**: product listing cards have been redesigned to match HTML templates (un-rounded bottom edge, bold `#C2410C` orange action links).

---

## 6. Role-Based Access Control (RBAC)

```
┌────────────────────────────────────────────────────────────────┐
│                        ADMIN (Superuser)                       │
│  ✅ All permissions across all modules                         │
│  ✅ User management (create/delete/promote any role)           │
│  ✅ Access to all dashboards                                   │
├────────────────────────────────────────────────────────────────┤
│                          SALES                                 │
│  ✅ Quote/enquiry management (provide, counter, accept, reject)│
│  ✅ Offer/promotion management (CRUD)                          │
│  ✅ Sales pipeline analytics & Excel export                    │
│  ✅ Mark orders as delivered                                   │
│  ✅ Sales Dashboard access                                     │
├────────────────────────────────────────────────────────────────┤
│                         SUPPORT                                │
│  ✅ Order tracking & management (cancel, refund, update address)│
│  ✅ Support ticket management                                  │
│  ✅ Live chat management (claim, respond, close)               │
│  ✅ FAQ management (CRUD)                                      │
│  ✅ User lookup                                                │
│  ✅ Activity log viewing                                       │
│  ✅ Mark orders as delivered                                   │
│  ✅ Support Dashboard access                                   │
├────────────────────────────────────────────────────────────────┤
│                          SELLER                                │
│  ✅ Product management (own products only)                     │
│  ✅ View own products analytics                                │
│  ✅ Seller Dashboard access                                    │
├────────────────────────────────────────────────────────────────┤
│                         CUSTOMER                               │
│  ✅ Browse & search products                                   │
│  ✅ Shopping cart & checkout                                    │
│  ✅ Place orders & enquiries                                   │
│  ✅ Accept/counter quotes                                      │
│  ✅ View own orders                                            │
│  ✅ Request item returns                                       │
│  ✅ Create support tickets                                     │
│  ✅ Use chatbot / live chat                                    │
│  ✅ Write product reviews                                      │
│  ✅ Receive notifications                                      │
└────────────────────────────────────────────────────────────────┘
```

**Self-registration** allows only `customer` and `seller` roles.  
**Staff roles** (`admin`, `sales`, `support`) must be assigned by an Admin via `/api/users/admin-create` or the `promoteUser.js` CLI script.

---

## 7. Real-Time Event Map

| Socket Event | Direction | Emitter | Room Target | Listeners | Trigger |
|---|---|---|---|---|---|
| `newNotification` | Server → Client | `notificationController` | `{userId}` | NotificationDropdown | Any notification created |
| `orderStatusChanged` | Server → Client | `orderController` | `{userId}` | MyOrdersPage, OrderPage | Order paid, delivered, cancelled, accepted |
| `newEnquiry` | Server → Client | `orderController` | `sales` | SalesDashboard | New enquiry created |
| `enquiryStatusChanged` | Server → Client | `orderController` | `sales` | SalesDashboard | Enquiry status change (accepted/rejected/countered) |
| `quoteUpdated` | Server → Client | `orderController` | `{userId}` | MyOrdersPage | Quote provided or counter-proposed |
| `quoteStatusChanged` | Server → Client | `orderController` | `{userId}` | MyOrdersPage | Quote accepted/rejected by sales |
| `quoteCounterProposed` | Server → Client | `orderController` | `sales` | SalesDashboard | Customer counter-offer |
| `newChatEscalation` | Server → Client | `chatSessionController` | `support` | SupportDashboard | Chat escalated to human |
| `newChatMessage` | Server → Client | `chatSessionController` | `chat_{sessionId}` | Chat UI | New message in chat |
| `offerListUpdated` | Server → Client | `offerController` | Broadcast | SalesDashboard, HomePage | Offer created/updated/deleted |
| `joinRoom` | Client → Server | App.js | — | server.js | User login |
| `joinSalesRoom` | Client → Server | App.js | — | server.js | Sales user login |
| `joinSupportRoom` | Client → Server | App.js | — | server.js | Support user login |
| `joinChatRoom` | Client → Server | Chat UI | — | server.js | Enter chat session |

---

## 8. API Endpoint Reference

Full endpoint reference already documented in [Section 4.4](#44-api-routes--controllers). Summary:

| Module | Base Path | Endpoints |
|---|---|---|
| Users | `/api/users` | 11 endpoints |
| Products | `/api/products` | 9 endpoints |
| Orders | `/api/orders` | 22 endpoints |
| Notifications | `/api/notifications` | 4 endpoints |
| Offers | `/api/offers` | 7 endpoints |
| Tickets | `/api/tickets` | 6 endpoints |
| FAQs | `/api/faqs` | 5 endpoints |
| Chat Sessions | `/api/chat-sessions` | 8 endpoints |
| Activity Logs | `/api/activity-logs` | 2 endpoints |
| Upload | `/api/upload` | 1 endpoint |

**Total: 75 API endpoints**

---

## 9. Notification System

Notifications are created by the server and pushed to the client in real-time:

| Trigger | Type | Recipient | Message Pattern |
|---|---|---|---|
| Order placed | `order_placed` | Customer | "Your order #XXXX has been placed" |
| Payment confirmed | `order_paid` | Customer | "Payment confirmed for order #XXXX" |
| Order delivered | `order_delivered` | Customer | "Your order #XXXX has been delivered" |
| Quote provided by sales | `quote_received` | Customer | "Sales has provided a quote of ₹XXX" |
| Counter-offer proposed | `quote_counter_proposed` | Customer/Sales | "Counter offer proposed/received" |
| Order cancelled | `general` | Customer | "Your order #XXXX has been cancelled" |
| Counter accepted by sales | `general` | Customer | "Sales accepted the counter" |
| Counter declined by sales | `general` | Customer | "Sales declined the counter" |
| Refund processed | `general` | Customer | "Refund of ₹XXX processed" |

**Flow:** Controller → `createNotification()` → Save to DB → Emit via `global.io.to(userId).emit('newNotification', ...)` → NotificationDropdown receives and updates badge

---

## 10. Enquiry & Negotiation Pipeline

```
Customer creates enquiry          Sales provides quote
     │                                  │
     ▼                                  ▼
  ┌──────────┐    ┌──────────┐    ┌──────────┐
  │ PENDING  │───▶│ QUOTED   │───▶│ ACCEPTED │ ──▶ Converts to Standard Order
  └──────────┘    └──────────┘    └──────────┘
       │               │              ▲
       │               │              │
       │               ▼              │
       │         ┌───────────┐        │
       │         │ COUNTERED │────────┘ (via accept-counter)
       │         └───────────┘
       │               │
       │               ▼
       │         ┌───────────┐
       └────────▶│ REJECTED  │
                 └───────────┘
```

**Enquiry States:** `pending` → `quoted` → `accepted` / `countered` / `rejected`

**Key Rules:**
- On `accepted`: `orderType` changes from `enquiry` to `standard`, enabling payment
- Counter-offers can come from either the customer or sales team
- Sales can accept a customer's counter (converts to standard) or decline it
- Rejected enquiries keep `orderType: 'enquiry'` for historical records

---

## 11. Deployment & Environment

### Development

```bash
# Install all dependencies
npm run install-all

# Run both client and server concurrently
npm start
```

- **Server:** `http://localhost:5000` (nodemon with auto-restart)
- **Client:** `http://localhost:3000` (React dev server with proxy to :5000)
- **Proxy:** Client's `package.json` has `"proxy": "http://localhost:5000"` for API calls

### Production

```bash
# Build client
cd client && npm run build

# Start server in production
cd server && npm run prod
```

- Express serves `client/build` as static files
- All routes fallback to `index.html` (SPA)
- Stack traces hidden in error responses

---

## 12. Entity-Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ PRODUCT : "creates (seller)"
    USER ||--o{ ORDER : "places"
    USER ||--o{ NOTIFICATION : "receives"
    USER ||--o{ TICKET : "creates"
    USER ||--o{ CHATSESSION : "initiates"
    USER ||--o{ CHATSESSION : "assigned as agent"
    USER ||--o{ OFFER : "creates (sales)"
    USER ||--o{ ACTIVITYLOG : "performs"

    PRODUCT ||--o{ REVIEW : "has"
    PRODUCT ||--o{ ORDERITEM : "referenced in"
    PRODUCT ||--o{ OFFER : "applicable to"

    ORDER ||--|{ ORDERITEM : "contains"
    ORDER ||--o{ TICKET : "related to"

    TICKET ||--|{ TICKETMESSAGE : "has"
    CHATSESSION ||--|{ CHATMESSAGE : "has"

    USER {
        string name
        string email
        string password
        string role
        object address
        string phone
    }

    PRODUCT {
        string name
        string image
        string brand
        string category
        number price
        array wholesaleTiers
        number countInStock
        boolean isFeatured
    }

    ORDER {
        string orderType
        string enquiryStatus
        number totalPrice
        boolean isPaid
        boolean isDelivered
        boolean isCancelled
        string refundStatus
    }

    NOTIFICATION {
        string type
        string title
        string message
        boolean isRead
    }

    OFFER {
        string title
        string discountCode
        number discountPercent
        boolean isActive
        date validFrom
        date validUntil
    }

    TICKET {
        string subject
        string status
    }

    FAQ {
        string question
        string answer
        string category
        boolean isPublished
    }

    CHATSESSION {
        string status
    }

    ACTIVITYLOG {
        string entityType
        string action
        string details
    }
```

---

> **This document covers every model, route, controller, middleware, component, page, slice, utility, and real-time event in the BuildBazar codebase.**
