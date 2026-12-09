# 🏗️ BuildBazaar — Technical Architecture Document

> **Version:** 1.1  
> **Last Updated:** December 2026  
> **Author:** BuildBazaar Engineering  
> **Status:** Living Document

---

## 1. System Architecture Overview

BuildBazaar is a **full-stack MERN monorepo** (MongoDB, Express 5, React 19, Node.js) with real-time capabilities via Socket.IO. The system follows a classic three-tier architecture: React SPA client, Express REST API server, and MongoDB document database.

```
┌────────────────────────────────────────────────────────────────────┐
│                        CLIENT TIER (React 19)                      │
│  React Router 7 · Redux Toolkit · Axios · Socket.IO Client        │
│  TailwindCSS 3 · Framer Motion · Lucide React                     │
├────────────────────────────────────────────────────────────────────┤
│              HTTP REST (Axios)  │  WebSocket (Socket.IO)           │
├────────────────────────────────────────────────────────────────────┤
│                      SERVER TIER (Express 5)                       │
│  Node.js · JWT · bcryptjs · Multer · Morgan · Mongoose 9          │
│  Socket.IO Server · express-async-handler                          │
├────────────────────────────────────────────────────────────────────┤
│                     DATA TIER (MongoDB)                            │
│  Collections: Users, Products, Orders, Notifications, Offers,     │
│  Tickets, FAQs, ChatSessions, ActivityLogs                        │
└────────────────────────────────────────────────────────────────────┘
```

### 1.1 Design Principles

- **Monorepo Structure**: Single repository with `client/` and `server/` co-located for simplified development
- **API-First Design**: All business logic accessible via REST APIs; frontend is a thin presentation layer
- **Role-Based Segregation**: Dedicated dashboards per role, enforced at both API and UI levels
- **Real-Time by Default**: Socket.IO integrated at the server entry point, available in every controller
- **Stateless Authentication**: JWT tokens with no server-side session storage

---

## 2. Technology Stack

### 2.1 Backend

| Technology | Version | Purpose |
|---|---|---|
| Node.js | Latest LTS | Runtime environment |
| Express | 5.2.1 | Web framework with async route support |
| Mongoose | 9.3.3 | MongoDB ODM for schema definition, validation, and queries |
| IORedis | ^5.x | Redis client for API response caching, auth caching, and cart storage |
| BullMQ | ^5.x | Redis-backed delayed job queue & worker for 10h order auto-cancellation |
| Socket.IO | 4.8.3 | Bidirectional real-time WebSocket communication |
| JSON Web Token | 9.0.3 | Stateless authentication tokens (30-day expiry) |
| bcryptjs | 3.0.3 | Password hashing (salt rounds: 10) |
| multer | 2.1.1 | Multipart file uploads for product images |
| dotenv | 17.3.1 | Environment variable management |
| morgan | 1.10.1 | HTTP request logging (development only) |
| express-async-handler | 1.2.0 | Automatic async/await error catching |
| validator | 13.15.26 | Input validation utilities |
| cors | 2.8.6 | Cross-origin resource sharing |
| concurrently | 9.2.1 | Parallel process execution |
| nodemon | 3.1.14 | Auto-reload during development |

### 2.2 Frontend

| Technology | Version | Purpose |
|---|---|---|
| React | 19.2.4 | UI component library |
| React Router DOM | 7.13.2 | Client-side routing with URL parameters |
| Redux Toolkit | 2.11.2 | Global state management with slices and async thunks |
| React Redux | 9.2.0 | React-Redux bindings |
| Axios | 1.14.0 | HTTP client for REST API calls |
| Socket.IO Client | 4.8.3 | Real-time client for WebSocket events |
| TailwindCSS | 3.4.19 | Utility-first CSS framework |
| Framer Motion | 12.38.0 | Animations and page transitions |
| Lucide React | 1.7.0 | SVG icon library (20+ icons used) |
| React Toastify | 11.0.5 | Toast notification system |
| React Dropzone | 15.0.0 | Drag-and-drop file upload |
| xlsx | 0.18.5 | Excel file generation for sales exports |
| react-rating-stars-component | 2.2.0 | Star rating input component |

---

## 3. Repository Structure

```
construction_equip/
├── package.json                     # Root: concurrently runs client + server
├── .gitignore                       # Git exclusions
├── README.md                        # Project documentation
├── docs/                            # Project documentation suite
│
├── server/                          # ── BACKEND ──
│   ├── .env                         # Environment variables (not committed)
│   ├── package.json                 # Server dependencies
│   ├── server.js                    # Express + Socket.IO entry point
│   ├── seed.js                      # Database seeder script
│   ├── config/
│   │   ├── db.js                    # MongoDB connection (Mongoose)
│   │   └── redis.js                 # Redis (ioredis) + BullMQ connection helpers
│   ├── models/                      # Mongoose schemas (9 models)
│   │   ├── User.js                  # User schema (5 roles)
│   │   ├── Product.js               # Product + Review + WholesaleTier schemas
│   │   ├── Order.js                 # Order schema (standard + enquiry)
│   │   ├── Notification.js          # Notification schema
│   │   ├── Offer.js                 # Promotional offer schema
│   │   ├── Ticket.js                # Support ticket schema
│   │   ├── FAQ.js                   # FAQ/Knowledge base schema
│   │   ├── ChatSession.js           # Live chat session schema
│   │   └── ActivityLog.js           # Audit trail schema
│   ├── controllers/                 # Business logic (10 controllers)
│   │   ├── cartController.js        # Redis-backed, server-validated cart CRUD
│   │   ├── userController.js        # Auth, profile, user CRUD
│   │   ├── productController.js     # Products, reviews, recommendations
│   │   ├── orderController.js       # Orders, enquiries, negotiation, refunds
│   │   ├── notificationController.js# Notification CRUD + socket emit helper
│   │   ├── offerController.js       # Offers, coupon validation
│   │   ├── ticketController.js      # Support tickets + messaging
│   │   ├── faqController.js         # FAQ management
│   │   ├── chatSessionController.js # Live chat lifecycle
│   │   └── activityLogController.js # Activity logging + retrieval
│   ├── routes/                      # Express route definitions (11 files)
│   ├── utils/
│   │   ├── cache.js                 # Cache-aside helpers & pattern invalidation
│   │   └── cronJobs.js              # BullMQ order auto-cancel queue + hourly fallback sweep
│   ├── middleware/
│   │   └── authMiddleware.js        # JWT protect + 7 role-based guards
│   ├── scripts/
│   │   └── promoteUser.js           # CLI role assignment script
│   └── uploads/                     # Product images (multer destination)
│
├── client/                          # ── FRONTEND ──
│   ├── package.json                 # Client dependencies
│   ├── tailwind.config.js           # Tailwind custom theme config
│   ├── postcss.config.js            # PostCSS plugins
│   ├── public/                      # Static assets
│   └── src/
│       ├── index.js                 # ReactDOM root + Redux Provider
│       ├── App.js                   # Router + Socket.IO bootstrap + Layout
│       ├── App.css                  # Global CSS overrides
│       ├── index.css                # Tailwind @imports
│       ├── components/              # Reusable components (7 files)
│       │   ├── Navbar.js            # Navigation + search + categories (18KB)
│       │   ├── Footer.js            # Multi-column footer (7KB)
│       │   ├── Chatbot.js           # AI chatbot widget (6KB)
│       │   ├── ProductCard.js       # Product card component (5KB)
│       │   ├── NotificationDropdown.js  # Real-time notification bell (7KB)
│       │   ├── OfferBannerCard.js   # Promotional offer card (4KB)
│       │   └── AddToCartToast.js    # Custom cart toast notification (1KB)
│       ├── pages/                   # Page components (22 files)
│       ├── store/
│       │   ├── index.js             # Redux store configuration
│       │   └── slices/              # 6 Redux slices
│       └── utils/
│           ├── socket.js            # Socket.IO singleton client
│           └── getImageUrl.js       # Image URL resolver utility
```

---

## 4. Backend Architecture

### 4.1 Server Bootstrap Sequence

The Express server (`server/server.js`) initializes in the following order:

```
1. dotenv.config()           → Load environment variables
2. connectDB()               → Establish MongoDB connection
3. express()                 → Create Express app instance
4. morgan('dev')             → HTTP request logging (dev only)
5. express.json()            → JSON body parser middleware
6. cors()                    → Cross-origin resource sharing
7. Route mounting (×10)      → Mount all API route modules
8. Static file serving       → Serve /uploads directory
9. Production static serving → Serve React build (production only)
10. Error middleware          → Global error handler
11. http.createServer(app)   → Create HTTP server
12. new Server(server)       → Attach Socket.IO with CORS
13. req.io middleware         → Inject io into every request
14. global.io                → Global reference for controllers
15. Socket event handlers    → Room join/leave handlers
16. server.listen(PORT)      → Start listening
```

### 4.2 Database Architecture

**Database**: MongoDB (default: `mongodb://localhost:27017/construction_equip`)

#### 4.2.1 Entity-Relationship Diagram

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
```

#### 4.2.2 Data Models

| Model | Collection | Key Fields | Relationships | Indexes |
|-------|-----------|------------|---------------|---------|
| **User** | `users` | name, email, password, role, address, phone | Products, Orders, Notifications, Tickets | email (unique) |
| **Product** | `products` | name, image, brand, category, price, wholesaleTiers, countInStock | User (seller), Reviews (embedded), OrderItems | — |
| **Order** | `orders` | orderType, enquiryStatus, orderItems, shippingAddress, totalPrice, isPaid, isDelivered | User (customer), Products (via items), Cancellation/Refund metadata | — |
| **Notification** | `notifications` | type, title, message, link, isRead | User (recipient) | user (indexed) |
| **Offer** | `offers` | title, discountCode, discountPercent, isActive, validFrom, validUntil | User (creator), Products (applicable) | discountCode (sparse unique) |
| **Ticket** | `tickets` | subject, description, status, messages[] | User (creator), Order (optional) | — |
| **FAQ** | `faqs` | question, answer, category, isPublished | User (creator) | — |
| **ChatSession** | `chatsessions` | status, messages[] | User (customer), User (agent) | — |
| **ActivityLog** | `activitylogs` | entityType, entityId, action, details | User (performer) | {entityType, entityId} (compound) |

#### 4.2.3 Schema Patterns Used

- **Embedded Subdocuments**: Reviews in Product, Messages in Ticket/ChatSession, OrderItems in Order
- **Document References**: ObjectId refs between Users ↔ Products, Users ↔ Orders, etc.
- **Pre-Save Hooks**: Automatic password hashing on User save
- **Instance Methods**: `matchPassword()` for bcrypt comparison
- **Enum Validation**: Roles, statuses, categories constrained via Mongoose enums
- **Dynamic Defaults**: `validUntil` on Offer defaults to 7 days from creation

### 4.3 API Layer

The API exposes **81 endpoints** across **11 resource modules**:

| Module | Base Path | # Endpoints | Key Operations |
|--------|-----------|-------------|----------------|
| Cart | `/api/cart` | 6 | Get/hydrate Redis cart, upsert/remove items, meta sync, clear, guest merge |
| Users | `/api/users` | 11 | Register, login, profile CRUD, admin user management, password reset |
| Products | `/api/products` | 9 | Product CRUD, search, pagination, reviews, recommendations |
| Orders | `/api/orders` | 22 | Standard orders, enquiries, negotiation pipeline, cancellations, refunds |
| Notifications | `/api/notifications` | 4 | Fetch, unread count, mark read |
| Offers | `/api/offers` | 7 | Offer CRUD, coupon validation, product-specific offers |
| Tickets | `/api/tickets` | 6 | Ticket CRUD, messaging, status management |
| FAQs | `/api/faqs` | 5 | FAQ CRUD, published/unpublished filtering |
| Chat Sessions | `/api/chat-sessions` | 8 | Session lifecycle, escalation, messaging, claiming |
| Activity Logs | `/api/activity-logs` | 2 | Recent logs, entity-scoped logs |
| Upload | `/api/upload` | 1 | Image file upload |

### 4.4 Real-Time Architecture (Socket.IO)

Socket.IO runs on the same HTTP server as Express. The `io` instance is available to controllers via `req.io` (middleware injection) and `global.io` (fallback).

#### Socket Room Design

| Room | Joined By | Purpose |
|------|-----------|---------|
| `{userId}` | Individual users on login | Personal notifications, order updates |
| `sales` | Users with `role: sales` | Enquiry alerts, pipeline updates |
| `support` | Users with `role: support` | Chat escalations, ticket alerts |
| `chat_{sessionId}` | Chat participants | Real-time chat messaging |

#### Server-Emitted Events

| Event | Room Target | Trigger |
|-------|-------------|---------|
| `newNotification` | `{userId}` | Any notification created |
| `orderStatusChanged` | `{userId}` | Order paid/delivered/cancelled |
| `newEnquiry` | `sales` | New enquiry created |
| `enquiryStatusChanged` | `sales` | Enquiry status change |
| `quoteUpdated` | `{userId}` | Quote provided or counter-proposed |
| `quoteStatusChanged` | `{userId}` | Quote accepted/rejected by sales |
| `quoteCounterProposed` | `sales` | Customer counter-offer |
| `newChatEscalation` | `support` | Chat escalated to human |
| `newChatMessage` | `chat_{sessionId}` | New message in chat |
| `offerListUpdated` | Broadcast | Offer created/updated/deleted |

### 4.5 File Upload Architecture

- **Engine**: Multer with disk storage
- **Destination**: `server/uploads/`
- **Filename Format**: `{fieldname}-{timestamp}{extension}`
- **Accepted Types**: `.jpg`, `.jpeg`, `.png` (validated by extension + MIME type)
- **Serving**: `express.static()` at `/uploads` path
- **Client Resolution**: `getImageUrl()` utility prepends API base URL for relative paths

---

## 5. Frontend Architecture

### 5.1 Application Bootstrap

```
index.js
  └─ <Provider store={store}>     ← Redux Provider
       └─ <App />
            ├─ Axios 401 interceptor setup     ← Auto-logout on expired JWT
            ├─ Socket.IO lifecycle management  ← Connect/disconnect on auth state
            └─ <Router>
                 ├─ <Navbar />
                 ├─ <main> <Routes> ... </Routes> </main>
                 ├─ <Footer />
                 ├─ <Chatbot />
                 └─ <ToastContainer />
```

### 5.2 Routing Architecture

26 client-side routes organized by feature area:

| Area | Routes | Components |
|------|--------|------------|
| **Storefront** | `/`, `/all-products`, `/search/:keyword`, `/category/:category`, `/product/:id` | HomePage, AllProductsPage, ProductPage |
| **Auth** | `/login`, `/register`, `/forgot-password`, `/reset-password/:token` | LoginPage, RegisterPage, ForgotPasswordPage, ResetPasswordPage |
| **Checkout** | `/cart`, `/shipping`, `/payment`, `/demo-payment`, `/placeorder`, `/payment-success` | CartPage, ShippingPage, PaymentPage, DemoPaymentPage, PlaceOrderPage, PaymentSuccessPage |
| **Account** | `/profile`, `/myorders`, `/order/:id`, `/product/:id/review` | ProfilePage, MyOrdersPage, OrderPage, ReviewProductPage |
| **Dashboards** | `/dashboard`, `/sales/dashboard`, `/support/dashboard` | DashboardPage, SalesDashboard, SupportDashboard |
| **Support** | `/contact-support`, `/info/:slug` | ContactSupportPage, InfoPage |

### 5.3 State Management (Redux Toolkit)

6 Redux slices manage all global state:

| Slice | Key State | Async Thunks | Persistence |
|-------|-----------|-------------|-------------|
| `authSlice` | `userInfo`, `loading`, `error` | `login`, `register` | localStorage (`userInfo`) |
| `productSlice` | `products`, `product`, `page`, `pages` | `listProducts`, `listProductDetails`, `createProductReview` | — |
| `cartSlice` | `cartItems`, `shippingAddress`, `paymentMethod`, `appliedCoupon`, `orderNotes`, `warnings` | `fetchServerCart`, `mergeServerCart`, `addToCart`, `removeFromCart`, `saveShippingAddress`, `savePaymentMethod`, `saveOrderNotes`, `applyCoupon`, `removeCoupon`, `clearCart` | localStorage (guest) + Redis `/api/cart` (authenticated) |
| `orderSlice` | `order`, `loading`, `success`, `error` | `createOrder`, `getOrderDetails`, `payOrder` | — |
| `notificationSlice` | `items`, `unreadCount`, `loading` | `fetchNotifications`, `fetchUnreadCount`, `markNotificationRead`, `markAllNotificationsRead` | — (clears on logout) |
| `offerSlice` | `offers`, `productOffers`, `validatedCoupon` | `fetchOffers`, `fetchAdminOffers`, `createOffer`, `updateOffer`, `deleteOffer`, `fetchProductOffers`, `validateCoupon` | — |

### 5.4 Component Architecture

**Reusable Components** (7):
- `Navbar` (18KB) — Navigation, search, category mega-menu, location, cart badge, notification bell, user menu
- `Footer` (7KB) — Multi-column footer with links
- `Chatbot` (6KB) — Floating chat widget with keyword-based responses
- `ProductCard` (5KB) — Product card with image, price, rating, wholesale indicator
- `NotificationDropdown` (7KB) — Bell icon with real-time updates
- `OfferBannerCard` (4KB) — Promotional offer display card
- `AddToCartToast` (1KB) — Custom auto-dismissing toast

**Page Components** (22): Full page views ranging from 3KB (PaymentSuccessPage) to 59KB (SupportDashboard)

### 5.5 Styling Architecture

- **Framework**: TailwindCSS 3.4 with PostCSS + Autoprefixer
- **Custom Theme**: Extended with `amazon_blue`, `amazon_yellow`, `light_bg` colors and `marquee` animation
- **Design Language**: Dark industrial navbar with orange accents, white content areas, high-contrast action buttons
- **Animations**: Framer Motion for page transitions, hover effects, and micro-interactions
- **Icons**: Lucide React for consistent SVG iconography (20+ icons)

---

## 6. Deployment Architecture

### 6.1 Development Mode

```
npm start (root)
  ├─ Client: http://localhost:3000 (React dev server, proxy → :5000)
  └─ Server: http://localhost:5000 (nodemon, auto-restart)
```

- Client `package.json` proxy: `"proxy": "http://localhost:5000"`
- Morgan HTTP logging enabled
- Error stack traces included in API responses

### 6.2 Production Mode

```
npm run build (client)   → Generates client/build/
npm run prod  (server)   → Runs node server.js
```

- Express serves `client/build` as static files
- SPA fallback: all routes → `index.html`
- Stack traces hidden in error responses
- Morgan logging disabled

### 6.3 Environment Variables

| Variable | Default | Required | Description |
|----------|---------|----------|-------------|
| `PORT` | `5000` | No | Server port |
| `MONGO_URI` | `mongodb://localhost:27017/construction_equip` | Yes | MongoDB connection string |
| `JWT_SECRET` | — | Yes | JWT signing secret key |
| `NODE_ENV` | `development` | No | Environment mode |
| `CLIENT_ORIGIN` | `http://localhost:3000` | No | CORS origin for Socket.IO |
| `REDIS_URL` | `redis://127.0.0.1:6379` | No | Redis connection string for caching, auth cache, cart, and BullMQ |
| `REDIS_ENABLED` | `true` | No | Set to `false` to disable Redis and use MongoDB/in-memory fallbacks |

---

## 7. Data Flow Diagrams

### 7.1 Standard Order Flow

```
Customer                    Server                      Database
   │                          │                            │
   ├─ POST /api/orders ──────►│                            │
   │                          ├─ Create Order ────────────►│
   │                          ├─ Create Notification ─────►│
   │                          ├─ socket.emit('newNotification')
   │◄── 201 Created ──────────┤                            │
   │                          │                            │
   ├─ PUT /orders/:id/pay ───►│                            │
   │                          ├─ Update isPaid ───────────►│
   │                          ├─ Create Notification ─────►│
   │◄── Updated Order ────────┤                            │
   │                          │                            │
   Staff ── PUT /:id/deliver ►│                            │
                              ├─ Update isDelivered ──────►│
                              ├─ Create Notification ─────►│
                              ├─ socket.emit('orderStatusChanged')
```

### 7.2 Enquiry Negotiation Flow

```
┌──────────┐    ┌──────────┐    ┌──────────┐
│ PENDING  │───►│ QUOTED   │───►│ ACCEPTED │ ──► Standard Order
└──────────┘    └──────────┘    └──────────┘
     │               │              ▲
     │               ▼              │
     │         ┌───────────┐        │
     │         │ COUNTERED │────────┘ (accept-counter)
     │         └───────────┘
     │               │
     ▼               ▼
┌───────────┐  ┌───────────┐
│ REJECTED  │  │  DECLINED │
└───────────┘  └───────────┘
```

### 7.3 Chat Escalation Flow

```
Bot → Waiting → Agent Claims → Active → Closed
 │                                │
 └── Direct close ────────────────┘
```

---

## 8. Error Handling Strategy

| Layer | Strategy | Implementation |
|-------|----------|---------------|
| **Express Routes** | `express-async-handler` wraps async controllers; errors propagate to global middleware | All controllers |
| **Global Error Middleware** | Catches all errors, returns `{ message, stack? }` with env-aware stack traces | `server.js` L62-69 |
| **Socket Emissions** | All socket emits wrapped in try/catch — never block the API response | Throughout controllers |
| **MongoDB Connection** | `process.exit(1)` on connection failure | `config/db.js` |
| **Frontend Axios** | Global 401 interceptor triggers logout; per-thunk error handling with `rejectWithValue` | `App.js`, all slices |
| **Frontend UI** | Loading spinners, error messages, toast notifications for all operations | All pages |

---

> **Document End** — This architecture document should be updated as the system evolves.
