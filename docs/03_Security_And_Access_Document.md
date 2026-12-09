# 🔒 BuildBazaar — Security & Access Control Document

> **Version:** 1.1  
> **Last Updated:** December 2026  
> **Author:** BuildBazaar Engineering  
> **Status:** Living Document

---

## 1. Security Architecture Overview

BuildBazaar implements a multi-layered security architecture spanning authentication, authorization, data protection, and operational audit. Security is enforced at both the API (backend) and UI (frontend) layers to ensure defense in depth.

```
┌──────────────────────────────────────────────────────────────────┐
│                     SECURITY LAYERS                              │
├──────────────────────────────────────────────────────────────────┤
│  Layer 1: AUTHENTICATION (JWT)                                   │
│    → Token generation, verification, and lifecycle management    │
├──────────────────────────────────────────────────────────────────┤
│  Layer 2: AUTHORIZATION (RBAC)                                   │
│    → 7 middleware guards across 5 user roles                     │
├──────────────────────────────────────────────────────────────────┤
│  Layer 3: DATA PROTECTION                                        │
│    → Password hashing, token hashing, input validation           │
├──────────────────────────────────────────────────────────────────┤
│  Layer 4: TRANSPORT & API SECURITY                               │
│    → CORS, error handling, environment-aware responses           │
├──────────────────────────────────────────────────────────────────┤
│  Layer 5: OPERATIONAL SECURITY                                   │
│    → Activity logs, audit trail, role escalation prevention      │
└──────────────────────────────────────────────────────────────────┘
```

---

## 2. Authentication System

### 2.1 JWT Token Architecture

| Aspect | Implementation |
|--------|---------------|
| **Token Type** | JSON Web Token (JWT) via `jsonwebtoken` v9.0.3 |
| **Signing Secret** | `JWT_SECRET` environment variable |
| **Token Expiry** | 30 days from issuance |
| **Token Payload** | `{ id: user._id }` — minimal payload for security |
| **Token Transport** | `Authorization: Bearer <token>` header |
| **Token Storage** | Client-side `localStorage` (persisted across sessions) |
| **Token Lifecycle** | Generated on login/register → sent to client → stored in localStorage → attached to API requests → verified on server → auto-logout on expiry |

### 2.2 Token Generation

```javascript
// server/controllers/userController.js
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};
```

The token is returned as part of the login/register response body alongside user profile data. The client stores it in localStorage and Redux state.

### 2.3 Token Verification

**File**: `server/middleware/authMiddleware.js`

The `protect` middleware:
1. Extracts the Bearer token from the `Authorization` header
2. Verifies the token signature using `JWT_SECRET`
3. Resolves the user document from Redis cache (`user:auth:<id>`, 15-min TTL) with MongoDB fallback (excluding password); cache is invalidated on profile update, admin update, deletion, or password reset
4. Attaches the user to `req.user` for downstream middleware and controllers
5. Returns `401 Unauthorized` if token is missing, malformed, or expired

### 2.4 Automatic Token Expiry Handling

**File**: `client/src/App.js`

A global Axios response interceptor monitors for 401 responses:
- If a 401 is received (and it's **not** a login request), the user is automatically logged out
- Redux state is cleared, localStorage is cleaned, and the user is redirected
- The promise chain is halted to prevent downstream error toast spam

### 2.5 Password Security

| Aspect | Implementation |
|--------|---------------|
| **Hashing Algorithm** | bcryptjs with 10 salt rounds |
| **Hash Timing** | Pre-save Mongoose hook (only when password field is modified) |
| **Password Comparison** | `user.matchPassword(enteredPassword)` instance method using `bcrypt.compare()` |
| **Password Storage** | Only bcrypt hash stored in database; plain text never persisted |
| **Password in API** | `select('-password')` on all user queries; password excluded from JWT payload |

### 2.6 Password Reset Flow

```
1. Customer requests reset     → POST /api/users/forgot-password
2. Server generates token      → crypto.randomBytes(20).toString('hex')
3. Token hashed for storage    → SHA-256 hash stored in user.resetPasswordToken
4. Expiry set                  → user.resetPasswordExpire = Date.now() + 1 hour
5. Reset link sent             → /reset-password/<unhashed-token>
6. Customer submits new pass   → PUT /api/users/reset-password/:token
7. Server hashes URL token     → SHA-256 to match stored hash
8. Validates expiry            → resetPasswordExpire > Date.now()
9. Updates password            → Triggers pre-save hook for bcrypt hashing
10. Clears reset fields        → resetPasswordToken = undefined, resetPasswordExpire = undefined
```

**Security Properties**:
- Only the SHA-256 hash of the token is stored in the database
- Token expires after 1 hour (single use)
- Case-insensitive email lookup for reset requests

---

## 3. Authorization System (RBAC)

### 3.1 Role Definitions

BuildBazaar implements **5 user roles** with hierarchical permissions:

| Role | Type | Registration | Description |
|------|------|-------------|-------------|
| `customer` | External | Self-registration | Standard buyer — browse, purchase, enquire |
| `seller` | External | Self-registration | Vendor — manage own products, view orders |
| `sales` | Internal Staff | Admin-created only | Manage enquiry pipeline, offers, promotions |
| `support` | Internal Staff | Admin-created only | Manage tickets, orders, live chat, user lookup |
| `admin` | Internal Staff | Seeded / Admin-created | Full platform access — superuser |

### 3.2 Role Hierarchy

```
                    ┌──────────┐
                    │  ADMIN   │ ← Full access to everything
                    └────┬─────┘
                         │
          ┌──────────────┼──────────────┐
          ▼              ▼              ▼
    ┌──────────┐   ┌──────────┐   ┌──────────┐
    │  SALES   │   │ SUPPORT  │   │  SELLER  │
    └──────────┘   └──────────┘   └──────────┘
                                        │
                                        ▼
                                  ┌──────────┐
                                  │ CUSTOMER │
                                  └──────────┘
```

### 3.3 Middleware Guards

**File**: `server/middleware/authMiddleware.js`

7 middleware functions enforce access control:

| Middleware | Allowed Roles | Usage |
|-----------|--------------|-------|
| `protect` | Any authenticated user | All protected routes — extracts and verifies JWT |
| `admin` | `admin` only | User management, delete operations |
| `seller` | `seller`, `admin` | Product CRUD |
| `sales` | `sales`, `admin` | Enquiry management, offer CRUD |
| `support` | `support`, `admin` | Ticket management, chat management |
| `supportOrAdmin` | `support`, `admin` | User lookup, order tracking |
| `staff` | `admin`, `sales`, `support` | Cross-department actions (mark delivered) |

**Middleware Chaining Pattern**:
```
Route → protect → roleGuard → controller
```

### 3.4 Role-Based Access Matrix

| Feature | Customer | Seller | Sales | Support | Admin |
|---------|:--------:|:------:|:-----:|:-------:|:-----:|
| Browse & buy products | ✅ | ✅ | ✅ | ✅ | ✅ |
| Manage own profile | ✅ | ✅ | ✅ | ✅ | ✅ |
| View own orders | ✅ | ✅ | ✅ | ✅ | ✅ |
| Create support tickets | ✅ | ✅ | ✅ | ✅ | ✅ |
| Write product reviews | ✅ | ✅ | ✅ | ✅ | ✅ |
| Place enquiries | ✅ | ✅ | ❌ | ❌ | ✅ |
| Accept/counter quotes | ✅ | ❌ | ❌ | ❌ | ❌ |
| Request item returns | ✅ | ❌ | ❌ | ❌ | ❌ |
| Create/edit own products | ❌ | ✅ | ❌ | ❌ | ✅ |
| View seller analytics | ❌ | ✅ | ❌ | ❌ | ✅ |
| Quotes Kanban board | ❌ | ❌ | ✅ | ❌ | ✅ |
| Offer/promotion management | ❌ | ❌ | ✅ | ❌ | ✅ |
| Sales pipeline analytics | ❌ | ❌ | ✅ | ❌ | ✅ |
| Excel export (sales data) | ❌ | ❌ | ✅ | ❌ | ✅ |
| Mark orders delivered | ❌ | ❌ | ✅ | ✅ | ✅ |
| Order tracking (all orders) | ❌ | ❌ | ❌ | ✅ | ✅ |
| Cancel orders | ❌ | ❌ | ❌ | ✅ | ✅ |
| Process refunds | ❌ | ❌ | ❌ | ✅ | ✅ |
| Support ticket management | ❌ | ❌ | ❌ | ✅ | ✅ |
| Live chat (agent side) | ❌ | ❌ | ❌ | ✅ | ✅ |
| FAQ management | ❌ | ❌ | ❌ | ✅ | ✅ |
| User lookup | ❌ | ❌ | ❌ | ✅ | ✅ |
| Activity log viewing | ❌ | ❌ | ❌ | ✅ | ✅ |
| Manage users & roles | ❌ | ❌ | ❌ | ❌ | ✅ |
| Create staff accounts | ❌ | ❌ | ❌ | ❌ | ✅ |
| Delete products/users | ❌ | ❌ | ❌ | ❌ | ✅ |
| Team monitoring | ❌ | ❌ | ❌ | ❌ | ✅ |

### 3.5 Route-Level Access Control

#### User Routes (`/api/users`)

| Endpoint | Method | Guards |
|----------|--------|--------|
| `/` (register) | POST | Public |
| `/login` | POST | Public |
| `/forgot-password` | POST | Public |
| `/reset-password/:token` | PUT | Public |
| `/profile` | GET/PUT | `protect` |
| `/` (list users) | GET | `protect` → `supportOrAdmin` |
| `/admin-create` | POST | `protect` → `admin` |
| `/:id` (get user) | GET | `protect` → `supportOrAdmin` |
| `/:id` (update user) | PUT | `protect` → `admin` |
| `/:id` (delete user) | DELETE | `protect` → `admin` |

#### Product Routes (`/api/products`)

| Endpoint | Method | Guards |
|----------|--------|--------|
| `/` (list) | GET | Public |
| `/:id` (get) | GET | Public |
| `/top` | GET | Public |
| `/:id/recommendations` | GET | Public |
| `/` (create) | POST | `protect` → `seller` |
| `/:id` (update) | PUT | `protect` → `seller` + ownership check |
| `/:id` (delete) | DELETE | `protect` → `seller` + ownership check / admin override |
| `/:id/reviews` | POST | `protect` |

#### Order Routes (`/api/orders`)

| Endpoint | Method | Guards |
|----------|--------|--------|
| `/` (create) | POST | `protect` |
| `/myorders` | GET | `protect` |
| `/:id` | GET | `protect` + ownership check |
| `/:id/pay` | PUT | `protect` |
| `/:id/deliver` | PUT | `protect` → `staff` |
| `/:id/cancel` | PUT | `protect` → `supportOrAdmin` |
| `/:id/refund` | PUT | `protect` → `supportOrAdmin` |
| `/:id/update-address` | PUT | `protect` → `supportOrAdmin` |
| `/enquiries` | GET | `protect` → `staff` |
| `/enquiry` (create) | POST | `protect` |
| `/:id/quote` | PUT | `protect` → `sales` |
| `/:id/counter` | PUT | `protect` + ownership |
| `/:id/counter-by-sales` | PUT | `protect` → `sales` |
| `/:id/accept-counter` | PUT | `protect` → `sales` |
| `/:id/decline-counter` | PUT | `protect` → `sales` |
| `/:id/reject` | PUT | `protect` → `sales` |
| `/:id/accept-quote` | PUT | `protect` + ownership |
| `/sales-history` | GET | `protect` → `sales` |
| `/sales-closed` | GET | `protect` → `sales` |
| `/standard` | GET | `protect` → `supportOrAdmin` |
| `/` (all orders) | GET | `protect` → `admin` |

#### Support Routes

| Endpoint | Method | Guards |
|----------|--------|--------|
| `/api/tickets` (create) | POST | `protect` |
| `/api/tickets` (list) | GET | `protect` → `supportOrAdmin` |
| `/api/tickets/my-tickets` | GET | `protect` |
| `/api/tickets/:id/messages` | POST | `protect` |
| `/api/tickets/:id/status` | PUT | `protect` → `supportOrAdmin` |
| `/api/faqs` (public) | GET | Public |
| `/api/faqs` (create) | POST | `protect` → `supportOrAdmin` |
| `/api/faqs/all` | GET | `protect` → `supportOrAdmin` |
| `/api/chat-sessions` (list) | GET | `protect` → `supportOrAdmin` |
| `/api/chat-sessions/:id/claim` | PUT | `protect` → `supportOrAdmin` |
| `/api/activity-logs` | GET | `protect` → `supportOrAdmin` |

---

## 4. Frontend Security

### 4.1 Authentication-Gated UI

- **Dashboard Links**: Navbar dynamically shows/hides dashboard links based on `userInfo.role` from Redux state
- **Page Guards**: Each dashboard component validates the user's role on mount; unauthorized users are redirected to `/login`
- **Route Protection**: Checkout flow pages redirect to login if `userInfo` is null

### 4.2 Token Management

| Action | Behavior |
|--------|----------|
| **Login** | Token stored in `localStorage.userInfo` and Redux `authSlice.userInfo` |
| **Logout** | `localStorage.userInfo` cleared, Redux state reset, Socket.IO disconnected |
| **Page Refresh** | Token rehydrated from `localStorage` into Redux on app load |
| **Token Expiry** | Global Axios interceptor catches 401 → auto-logout |

### 4.3 Frontend Role-Based Rendering

```
Navbar
  ├─ Customer: Cart, Orders, Profile
  ├─ Seller:   + Seller Dashboard link
  ├─ Sales:    + Sales Dashboard link
  ├─ Support:  + Support Dashboard link
  └─ Admin:    + Admin Dashboard + Sales Dashboard + Support Dashboard links
```

---

## 5. Role Escalation Prevention

| Rule | Implementation |
|------|---------------|
| Self-registration limited to `customer` and `seller` | `userController.js` — register endpoint validates role |
| Staff roles require admin action | `POST /api/users/admin-create` protected by `admin` middleware |
| CLI role assignment requires DB access | `scripts/promoteUser.js` — direct MongoDB update |
| Admin cannot be self-assigned via registration | Registration endpoint enforces role whitelist |

---

## 6. Data Access Control

### 6.1 Ownership Enforcement

| Resource | Rule | Implementation |
|----------|------|---------------|
| **Products** | Sellers can only edit/delete their own products | `productController.js` — `product.user.toString() !== req.user._id.toString()` check; admin override |
| **Orders** | Customers can only view their own orders | `orderController.js` — ownership validation on GET /:id |
| **Counter-offers** | Only the order owner can propose a counter | `orderController.js` — `order.user.toString() !== req.user._id.toString()` check |
| **Notifications** | Users can only read/mark their own notifications | `notificationController.js` — `notification.user.toString() !== req.user._id.toString()` check |
| **Tickets** | Customers see only their own tickets; staff sees all | Separate endpoints: `/my-tickets` vs `/` |

### 6.2 Data Sanitization

| Aspect | Implementation |
|--------|---------------|
| **Password Exclusion** | All user queries use `.select('-password')` |
| **Error Message Sanitization** | Production mode hides stack traces in API responses |
| **Case-Insensitive Email** | Email lookups use regex `new RegExp(email, 'i')` to prevent case-based bypasses |
| **Input Validation** | `validator` library used for server-side input validation |

---

## 7. Transport Security

| Aspect | Implementation |
|--------|---------------|
| **CORS** | Express `cors()` middleware enabled globally |
| **Socket.IO CORS** | Configured with explicit origin (`CLIENT_ORIGIN`) and credentials support |
| **HTTP-Only API** | Currently HTTP; HTTPS should be configured at the reverse proxy/load balancer level for production |
| **File Upload Validation** | Double validation: file extension check + MIME type check for images |
| **File Type Restriction** | Only `.jpg`, `.jpeg`, `.png` accepted for upload |

---

## 8. Audit Trail & Activity Logging

### 8.1 Activity Log Model

All sensitive operations are recorded in the `ActivityLog` collection:

| Field | Type | Description |
|-------|------|-------------|
| `entityType` | String (enum) | `Order`, `Ticket`, `User`, `FAQ` |
| `entityId` | ObjectId | The affected entity |
| `action` | String | Description of the action taken |
| `details` | String | Additional context (e.g., old/new values) |
| `performedBy` | ObjectId → User | The staff member who performed the action |
| `createdAt` | Date | Timestamp (auto-generated) |

### 8.2 Logged Operations

| Operation | Entity Type | Details Logged |
|-----------|-------------|----------------|
| Order cancellation | `Order` | Cancel reason, cancelled by whom |
| Refund processing | `Order` | Refund amount, refund status, processed by whom |
| Shipping address update | `Order` | Old address → new address, updated by whom |
| Role change | `User` | Previous role → new role |
| Ticket status change | `Ticket` | Status transition |

### 8.3 Access to Logs

- **Endpoint**: `GET /api/activity-logs` — returns last 100 logs
- **Access**: `protect` → `supportOrAdmin`
- **UI**: Activity Logs tab in Support Dashboard
- **Entity-Scoped Lookup**: `GET /api/activity-logs/:entityType/:entityId`

---

## 9. Real-Time Security

### 9.1 Socket Room Isolation

| Room | Members | Data Visible |
|------|---------|-------------|
| `{userId}` | Single user | Only that user's notifications and order updates |
| `sales` | Sales team + admin | Enquiry pipeline events only |
| `support` | Support team + admin | Chat escalation events only |
| `chat_{sessionId}` | Chat participants only | Chat messages for that session |

### 9.2 Socket Emission Safety

- All socket emissions are wrapped in `try/catch` blocks
- Socket emission failures never block or break the HTTP response
- The `io` instance is injected via middleware (`req.io`) with a `global.io` fallback

---

## 10. Security Recommendations & Future Improvements

| Area | Current State | Recommended Improvement |
|------|--------------|------------------------|
| **HTTPS** | Not configured (HTTP only) | Deploy behind HTTPS reverse proxy (Nginx/Caddy) |
| **Rate Limiting** | Not implemented | Add `express-rate-limit` for login/register/password-reset endpoints |
| **CSRF Protection** | Not applicable (Bearer token auth) | N/A — stateless JWT auth is inherently CSRF-resistant |
| **Token Storage** | localStorage | Consider `httpOnly` cookies for enhanced XSS protection |
| **Token Refresh** | No refresh mechanism (30-day expiry) | Implement refresh token rotation for shorter-lived access tokens |
| **Input Sanitization** | Basic validation | Add `express-mongo-sanitize` to prevent NoSQL injection |
| **Helmet** | Not installed | Add `helmet` for secure HTTP headers |
| **Password Policy** | No minimum complexity | Enforce minimum length, complexity, and common password checks |
| **Account Lockout** | Not implemented | Lock accounts after N failed login attempts |
| **2FA** | Not implemented | Add optional TOTP-based two-factor authentication for staff roles |
| **API Key Auth** | Not implemented | Consider API keys for third-party/B2B integrations |
| **File Upload Scanning** | Extension + MIME only | Add virus scanning for uploaded files |
| **Logging** | Console-only | Integrate centralized logging (Winston + external service) |
| **Secret Rotation** | Manual | Implement automated JWT_SECRET rotation |

---

> **Document End** — This security document should be reviewed and updated with each major release.
