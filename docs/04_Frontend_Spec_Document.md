# 🎨 BuildBazaar — Frontend Specification Document

> **Version:** 1.0  
> **Last Updated:** August 2026  
> **Author:** BuildBazaar Engineering  
> **Status:** Living Document

---

## 1. Frontend Overview

BuildBazaar's frontend is a **React 19 Single Page Application (SPA)** bootstrapped with Create React App. It uses Redux Toolkit for state management, React Router 7 for client-side routing, TailwindCSS 3 for styling, and Socket.IO Client for real-time features. The UI follows an Amazon-inspired design language with a dark industrial theme, orange/amber accents, and clean white content areas.

### 1.1 Technology Summary

| Technology | Version | Role |
|---|---|---|
| React | 19.2.4 | Component library (functional components + hooks) |
| React Router DOM | 7.13.2 | Client-side routing |
| Redux Toolkit | 2.11.2 | Global state management |
| Axios | 1.14.0 | HTTP client |
| Socket.IO Client | 4.8.3 | Real-time WebSocket client |
| TailwindCSS | 3.4.19 | Utility-first CSS |
| Framer Motion | 12.38.0 | Animations |
| Lucide React | 1.7.0 | Icon library |
| React Toastify | 11.0.5 | Toast notifications |
| React Dropzone | 15.0.0 | File upload UI |
| xlsx | 0.18.5 | Excel export |
| react-rating-stars-component | 2.2.0 | Star rating input |

---

## 2. Design System

### 2.1 Color Palette

| Token | Value | Usage |
|-------|-------|-------|
| `amazon_blue` (default) | `#131921` | Primary dark (navbar background) |
| `amazon_blue` (light) | `#232f3e` | Secondary dark (footer, menus) |
| `amazon_yellow` | `#febd69` | Accent color (highlights, CTAs) |
| `light_bg` | `#f3f3f3` | Page backgrounds |
| Orange accent | `#C2410C` | Action links, category card CTAs |
| Amber accent | `#f5a623` | Gold accent color |
| White | `#FFFFFF` | Content area backgrounds |

### 2.2 Typography

- **Framework Default**: TailwindCSS system font stack
- **Headings**: Bold weights, responsive sizing via Tailwind classes
- **Body Text**: `text-sm` to `text-base` for readability
- **Dashboard Text**: Smaller text (`text-xs` to `text-sm`) for data-dense views

### 2.3 Design Language

| Principle | Implementation |
|-----------|---------------|
| **Dark Industrial Theme** | Black/dark navbar with orange accent line and compact controls |
| **Clean Content Areas** | White backgrounds for product grids, order details, forms |
| **High-Contrast Actions** | Bold, contrasting CTA buttons for primary actions |
| **Status Badges** | Color-coded badges: green (success), yellow (pending), red (error), blue (info) |
| **Glassmorphism** | `backdrop-blur-md` on hero CTA buttons for depth effect |
| **Micro-Interactions** | Arrow-shift on hover, scale-bump on cart badge, auto-dismissing toasts |

### 2.4 Custom Tailwind Configuration

```javascript
// tailwind.config.js — key extensions
module.exports = {
  theme: {
    extend: {
      colors: {
        amazon_blue: { DEFAULT: '#131921', light: '#232f3e' },
        amazon_yellow: '#febd69',
        light_bg: '#f3f3f3',
      },
      animation: {
        marquee: 'marquee 25s linear infinite',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-100%)' },
        },
      },
    },
  },
};
```

### 2.5 Iconography

All icons sourced from **Lucide React** (20+ icons used consistently):

| Icon | Usage |
|------|-------|
| `Search` | Search bar |
| `ShoppingCart` | Cart badge |
| `User` | Account menu |
| `Bell` | Notification dropdown |
| `MapPin` | Location selector |
| `Menu` / `X` | Mobile drawer toggle |
| `ChevronDown` | Dropdowns, accordions |
| `Package` | Order-related views |
| `Star` | Product ratings |
| `ArrowRight` | CTA buttons, navigation |
| `Plus` / `Minus` | Quantity controls |
| `Trash` | Delete actions |
| `Edit` | Edit actions |
| `Eye` | View/detail actions |

---

## 3. Application Architecture

### 3.1 Bootstrap Flow

```
client/src/index.js
  └─ ReactDOM.createRoot(document.getElementById('root'))
       └─ <Provider store={store}>          ← Redux store
            └─ <App />
                 ├─ useEffect: Axios 401 interceptor
                 ├─ useEffect: Socket.IO lifecycle
                 └─ <BrowserRouter>
                      ├─ <Navbar />
                      ├─ <main> <Routes> ... </Routes> </main>
                      ├─ <Footer />
                      ├─ <Chatbot />
                      └─ <ToastContainer position="bottom-right" />
```

### 3.2 Layout Structure

```
┌──────────────────────────────────────────────────────┐
│ Navbar (sticky top)                                   │
│  ┌─────────┬──────────────────┬────────┬────────────┐│
│  │ Logo    │ Search Bar       │ Account│ Cart + Bell ││
│  └─────────┴──────────────────┴────────┴────────────┘│
│  ┌──────────────────────────────────────────────────┐│
│  │ Category Navigation Bar (10 categories)           ││
│  └──────────────────────────────────────────────────┘│
├──────────────────────────────────────────────────────┤
│ Main Content Area (<Routes>)                          │
│                                                      │
│  (Page components render here)                        │
│                                                      │
├──────────────────────────────────────────────────────┤
│ Footer (multi-column)                                │
├──────────────────────────────────────────────────────┤
│ Chatbot (floating, bottom-right)                     │
│ Toast Container (bottom-right)                        │
└──────────────────────────────────────────────────────┘
```

---

## 4. Routing Specification

### 4.1 Complete Route Map

| Path | Component | Auth | Role Guard | Description |
|------|-----------|:----:|-----------|-------------|
| `/` | `HomePage` | ❌ | — | Landing page with hero, categories, featured products, offers |
| `/product/:id` | `ProductPage` | ❌ | — | Product detail page |
| `/product/:id/review` | `ReviewProductPage` | ✅ | — | Write product review |
| `/cart` | `CartPage` | ❌ | — | Shopping cart with coupon support |
| `/login` | `LoginPage` | ❌ | — | Email/password login |
| `/register` | `RegisterPage` | ❌ | — | Registration (customer/seller) |
| `/forgot-password` | `ForgotPasswordPage` | ❌ | — | Password reset request |
| `/reset-password/:token` | `ResetPasswordPage` | ❌ | — | Password reset with token |
| `/shipping` | `ShippingPage` | ✅ | — | Shipping address form |
| `/payment` | `PaymentPage` | ✅ | — | Payment method selection |
| `/demo-payment` | `DemoPaymentPage` | ✅ | — | Simulated payment gateway |
| `/payment-success` | `PaymentSuccessPage` | ✅ | — | Payment confirmation |
| `/placeorder` | `PlaceOrderPage` | ✅ | — | Order review & submit |
| `/order/:id` | `OrderPage` | ✅ | — | Order details & status |
| `/profile` | `ProfilePage` | ✅ | — | User profile management |
| `/myorders` | `MyOrdersPage` | ✅ | — | Order history + enquiries |
| `/dashboard` | `DashboardPage` | ✅ | Seller/Admin | Admin & seller dashboard |
| `/sales/dashboard` | `SalesDashboard` | ✅ | Sales/Admin | Sales pipeline dashboard |
| `/support/dashboard` | `SupportDashboard` | ✅ | Support/Admin | Support operations dashboard |
| `/all-products` | `AllProductsPage` | ❌ | — | Full product catalog |
| `/search/:keyword` | `AllProductsPage` | ❌ | — | Search results |
| `/category/:category` | `AllProductsPage` | ❌ | — | Category-filtered products |
| `/info/:slug` | `InfoPage` | ❌ | — | Static info pages |
| `/contact-support` | `ContactSupportPage` | ✅ | — | Support contact, tickets, FAQ |

### 4.2 URL Parameter Usage

| Parameter | Type | Used By |
|-----------|------|---------|
| `:id` | MongoDB ObjectId | Product detail, order detail, review pages |
| `:keyword` | String | Search results page |
| `:category` | String | Category filter page |
| `:token` | String | Password reset page |
| `:slug` | String (enum) | Info pages (about, terms, privacy, faq, shipping, returns) |

---

## 5. State Management Specification

### 5.1 Redux Store Structure

```javascript
{
  auth: {
    userInfo: Object | null,    // Current user data + JWT token
    loading: Boolean,
    error: String | null
  },
  products: {
    products: Array,            // Product listing
    product: Object | null,     // Single product detail
    loading: Boolean,
    error: String | null,
    page: Number,
    pages: Number,
    reviewResult: Object | null
  },
  cart: {
    cartItems: Array,           // Cart items with wholesale pricing
    shippingAddress: Object,    // Saved shipping address
    paymentMethod: String,      // Default: 'PayPal'
    appliedCoupon: Object | null // Applied discount coupon
  },
  order: {
    order: Object | null,       // Current order
    loading: Boolean,
    success: Boolean,
    error: String | null
  },
  notifications: {
    items: Array,               // Notification list
    unreadCount: Number,        // Unread count
    loading: Boolean,
    error: String | null
  },
  offers: {
    offers: Array,              // Public offers
    productOffers: Array,       // Product-specific offers
    loading: Boolean,
    error: String | null,
    successCreate: Boolean,
    successUpdate: Boolean,
    successDelete: Boolean,
    validatingCoupon: Boolean,
    couponError: String | null,
    validatedCoupon: Object | null
  }
}
```

### 5.2 Async Thunks (API Communication)

| Slice | Thunk | API Call | Description |
|-------|-------|---------|-------------|
| `authSlice` | `login` | `POST /api/users/login` | Authenticate user |
| `authSlice` | `register` | `POST /api/users` | Register new user |
| `productSlice` | `listProducts` | `GET /api/products` | Fetch product list |
| `productSlice` | `listProductDetails` | `GET /api/products/:id` | Fetch single product |
| `productSlice` | `createProductReview` | `POST /api/products/:id/reviews` | Submit review |
| `orderSlice` | `createOrder` | `POST /api/orders` | Create order |
| `orderSlice` | `getOrderDetails` | `GET /api/orders/:id` | Fetch order details |
| `orderSlice` | `payOrder` | `PUT /api/orders/:id/pay` | Mark order as paid |
| `notificationSlice` | `fetchNotifications` | `GET /api/notifications` | Get notifications |
| `notificationSlice` | `fetchUnreadCount` | `GET /api/notifications/unread-count` | Get unread count |
| `notificationSlice` | `markNotificationRead` | `PUT /api/notifications/:id/read` | Mark one read |
| `notificationSlice` | `markAllNotificationsRead` | `PUT /api/notifications/read-all` | Mark all read |
| `offerSlice` | `fetchOffers` | `GET /api/offers` | Get active offers |
| `offerSlice` | `fetchAdminOffers` | `GET /api/offers/all` | Get all offers (staff) |
| `offerSlice` | `createOffer` | `POST /api/offers` | Create offer |
| `offerSlice` | `updateOffer` | `PUT /api/offers/:id` | Update offer |
| `offerSlice` | `deleteOffer` | `DELETE /api/offers/:id` | Delete offer |
| `offerSlice` | `fetchProductOffers` | `GET /api/offers/product/:id` | Get product offers |
| `offerSlice` | `validateCoupon` | `POST /api/offers/validate` | Validate coupon |

### 5.3 localStorage Persistence

| Key | Slice | Data |
|-----|-------|------|
| `userInfo` | `authSlice` | Full user object including JWT token |
| `cartItems` | `cartSlice` | Array of cart items |
| `shippingAddress` | `cartSlice` | Saved shipping address |
| `appliedCoupon` | `cartSlice` | Applied discount coupon |

### 5.4 Cross-Slice Actions

- **`notificationSlice`** listens to `authSlice/logout` — clears all notification state on logout
- **`cartSlice`** updates localStorage on every cart mutation

---

## 6. Component Specifications

### 6.1 Navbar (`components/Navbar.js` — 18KB)

| Feature | Description |
|---------|-------------|
| **Logo** | BuildBazaar logo with proportionate scaling |
| **Search Bar** | Full-text search input → navigates to `/search/:keyword` |
| **Location Selector** | GPS-based or manual address entry for delivery location |
| **Category Mega-Menu** | 10 categories with icons, navigates to `/category/:category` |
| **Account Menu** | Login/register (guest) or profile/dashboard links (authenticated) |
| **Cart Badge** | Shopping cart icon with animated item count badge |
| **Notification Bell** | `<NotificationDropdown />` with unread count |
| **Mobile Drawer** | Off-canvas navigation for mobile breakpoints |
| **Role-Based Links** | Dashboard links shown based on `userInfo.role` |

**Categories** (with icons):

| Category | Icon |
|----------|------|
| Cement | 🧱 |
| Steel | ⚙️ |
| Sand & Aggregates | 🏖️ |
| Bricks & Blocks | 🧊 |
| Tiles & Flooring | 🪨 |
| Paints & Coatings | 🎨 |
| Pipes & Fittings | 🔧 |
| Electrical Supplies | ⚡ |
| Tools & Safety | 🛠️ |
| Machinery & Equipment | 🏗️ |

### 6.2 ProductCard (`components/ProductCard.js` — 5KB)

| Feature | Description |
|---------|-------------|
| **Product Image** | Clickable, links to `/product/:id` |
| **Product Name** | Truncated if too long |
| **Brand** | Displayed below name |
| **Rating** | Star display with review count |
| **Price** | Formatted in ₹ with wholesale indicator |
| **Add to Cart** | Button with hover arrow animation |
| **Wholesale Badge** | Shown when product has wholesale tiers |

### 6.3 NotificationDropdown (`components/NotificationDropdown.js` — 7KB)

| Feature | Description |
|---------|-------------|
| **Bell Icon** | With unread count badge |
| **Dropdown Panel** | List of latest 20 notifications |
| **Type-Specific Icons** | Different icons/colors per notification type |
| **Relative Timestamps** | "2 hours ago", "yesterday", etc. |
| **Read/Unread Styling** | Visual distinction for unread notifications |
| **Mark All Read** | Button to mark all as read |
| **Socket.IO Integration** | Listens to `newNotification` events for live updates |
| **Background Polling** | Polls every 30 seconds for missed updates |

### 6.4 Chatbot (`components/Chatbot.js` — 6KB)

| Feature | Description |
|---------|-------------|
| **Floating Widget** | Collapsible chat bubble, bottom-right |
| **Keyword-Based Bot** | Pattern matching for 10+ construction topics |
| **Bot Topics** | Cement, steel, orders, quotes, machinery, returns, bulk, delivery, payment, warranty |
| **Escalation** | "Talk to Agent" button to escalate to live support |
| **Message History** | In-memory with auto-scroll to latest |

### 6.5 Footer (`components/Footer.js` — 7KB)

| Feature | Description |
|---------|-------------|
| **Multi-Column Layout** | Company info, quick links, categories, contact |
| **Navigation Links** | Links to info pages (About, Terms, Privacy, FAQ) |
| **Contact Details** | Company address, email, phone |

### 6.6 OfferBannerCard (`components/OfferBannerCard.js` — 4KB)

| Feature | Description |
|---------|-------------|
| **Promotional Display** | Offer title, discount percentage, validity dates |
| **Discount Code** | Copyable discount code display |
| **Visual Styling** | Branded card with accent colors |

### 6.7 AddToCartToast (`components/AddToCartToast.js` — 1KB)

| Feature | Description |
|---------|-------------|
| **Custom Toast** | Auto-dismissing notification on cart add |
| **Smart Suppression** | Skips notification when user is already on cart page |
| **Cart Badge Animation** | Triggers scale-bump animation on cart badge |

---

## 7. Page Specifications

### 7.1 HomePage (16KB)

| Section | Description |
|---------|-------------|
| **Hero Section** | Full-width background video with dark overlay (`bg-black/60`), glassmorphic CTA buttons |
| **Offer Marquee** | Horizontal scrolling banner of active promotional offers |
| **Category Cards** | 10 category cards with un-rounded bottom edges, bottom-aligned images, orange action links |
| **Featured Products** | Product grid showcasing featured items |
| **Promotional Banners** | Additional promotional content sections |

### 7.2 AllProductsPage (23KB)

| Section | Description |
|---------|-------------|
| **Product Grid** | Responsive grid of `ProductCard` components |
| **Search Integration** | Reads `:keyword` from URL params for filtered results |
| **Category Filter** | Reads `:category` from URL params |
| **Pagination** | Client-side pagination controls synced with server |
| **Empty State** | Informative message when no products match |
| **Loading State** | Spinner during product fetch |

### 7.3 ProductPage (24KB)

| Section | Description |
|---------|-------------|
| **Image Gallery** | Product image display |
| **Product Info** | Name, brand, rating, price, stock status |
| **Wholesale Tiers** | Tiered pricing table when applicable |
| **Add to Cart** | Quantity selector with add-to-cart button |
| **Delivery Estimate** | Estimated delivery information |
| **Highlights & Specs** | Product highlights and specifications |
| **Product-Specific Offers** | Applicable promotional offers |
| **Reviews Section** | Review listing with ratings |
| **Recommendations** | Same-category product suggestions (max 4) |
| **Review CTA** | Link to write a review |

### 7.4 Checkout Flow

**CartPage (10KB)** → **ShippingPage (4KB)** → **PaymentPage (5KB)** → **PlaceOrderPage (7KB)** → **DemoPaymentPage (8KB)** → **PaymentSuccessPage (3KB)**

| Step | Key Features |
|------|-------------|
| **Cart** | Item list, quantity adjustment, wholesale pricing, coupon input, order summary |
| **Shipping** | Address form (pre-filled from saved), GPS capture option |
| **Payment** | Payment method selection |
| **Place Order** | Full order review, shipping/payment summary, place order or create enquiry |
| **Demo Payment** | Simulated payment card input and processing |
| **Payment Success** | Confirmation message with order link |

### 7.5 Dashboard Pages

#### DashboardPage (34KB) — Seller/Admin

| Tab | Features |
|-----|---------|
| **Overview** | Revenue stats, pending orders, total products, total users, quick links |
| **Products** | Product CRUD table with image upload (React Dropzone), create/edit modals |
| **Orders** | All orders table with status badges, mark delivered button |
| **Users & Roles** (Admin) | User table with role dropdown, delete user, create staff accounts |
| **Team Monitor** (Admin) | Sales/support team activity summaries, direct dashboard links |

#### SalesDashboard (48KB) — Sales Team

| Tab | Features |
|-----|---------|
| **Quotes & Enquiries** | 4-column Kanban: New → Quoted → Countered → Won. Quote modals, counter-offer handling |
| **Live Sheet** | Real-time spreadsheet of won/closed deals with Excel export |
| **Order History** | Full pipeline history with status filters, stats panel, Excel export |
| **Offer Management** | Offer CRUD with discount code, percentage, validity dates, toggle active/inactive |

#### SupportDashboard (59KB) — Support Team

| Tab | Features |
|-----|---------|
| **Order Tracking** | All standard orders, delivery status update, cancellation, refund, address edit, order timeline |
| **Tickets** | Ticket list (open/progress/closed), threaded messaging, status management |
| **Enquiries** | Dedicated bulk enquiry management view |
| **Live Chat** | Active sessions list, claim waiting sessions, real-time chat interface |
| **User Lookup** | Search by name/email/phone, user detail view, "View As" impersonation |
| **FAQ Editor** | FAQ CRUD with category, publish/unpublish toggle |
| **Activity Logs** | Recent activity feed with entity type, action, performer, timestamp |

### 7.6 Auth Pages

| Page | Size | Features |
|------|------|---------|
| **LoginPage** | 4KB | Email/password form, redirect after login |
| **RegisterPage** | 6KB | Registration form with role selection (customer/seller) |
| **ForgotPasswordPage** | 4KB | Email input for reset token generation |
| **ResetPasswordPage** | 4KB | New password + confirm password with token validation |

### 7.7 Account Pages

| Page | Size | Features |
|------|------|---------|
| **ProfilePage** | 8KB | Edit name, email, phone, address, password |
| **MyOrdersPage** | 25KB | Tabbed (Orders + Enquiries), status badges, quote accept/counter |
| **OrderPage** | 13KB | Full order details, payment/delivery status, item return requests |
| **ReviewProductPage** | 6KB | Star rating input, comment form, submit review |

### 7.8 Support Pages

| Page | Size | Features |
|------|------|---------|
| **ContactSupportPage** | 14KB | Support contact, ticket creation, FAQ display, live chat initiation |
| **InfoPage** | 12KB | Static content pages (About, Terms, Privacy, FAQ, Shipping, Returns) via `:slug` |

---

## 8. Real-Time Frontend Integration

### 8.1 Socket.IO Client Setup

**File**: `utils/socket.js`

```javascript
// Singleton Socket.IO client
const socket = io(process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000', {
  autoConnect: false,  // Manual connect on login
});
```

### 8.2 Connection Lifecycle

| Event | Trigger | Action |
|-------|---------|--------|
| **Connect** | User login (`userInfo` set in Redux) | `socket.connect()` → `emit('joinRoom', userId)` |
| **Join Sales Room** | User role is `sales` | `emit('joinSalesRoom')` |
| **Join Support Room** | User role is `support` | `emit('joinSupportRoom')` |
| **Disconnect** | User logout (`userInfo` cleared) | `socket.disconnect()` |

### 8.3 Event Listeners by Component

| Component | Events Listened | Behavior |
|-----------|----------------|----------|
| **NotificationDropdown** | `newNotification` | Add notification to list, increment unread badge |
| **MyOrdersPage** | `orderStatusChanged`, `quoteUpdated`, `quoteStatusChanged` | Refresh order/enquiry lists |
| **SalesDashboard** | `newEnquiry`, `enquiryStatusChanged`, `quoteCounterProposed`, `offerListUpdated` | Refresh Kanban, offer list |
| **SupportDashboard** | `newChatEscalation`, `newChatMessage` | Refresh chat sessions, show new messages |
| **HomePage** | `offerListUpdated` | Refresh offer marquee |

---

## 9. Responsive Design

### 9.1 Breakpoint Strategy

TailwindCSS default breakpoints:

| Breakpoint | Min Width | Usage |
|------------|-----------|-------|
| `sm` | 640px | Small tablets |
| `md` | 768px | Tablets |
| `lg` | 1024px | Desktop |
| `xl` | 1280px | Wide desktop |
| `2xl` | 1536px | Ultra-wide |

### 9.2 Responsive Patterns

| Pattern | Implementation |
|---------|---------------|
| **Product Grid** | 1 col (mobile) → 2 col (sm) → 3 col (md) → 4 col (lg) |
| **Navbar** | Full horizontal (desktop) → mobile drawer (< lg) |
| **Dashboard Tabs** | Horizontal tabs (desktop) → scrollable tabs (mobile) |
| **Category Menu** | Mega-menu dropdown (desktop) → drawer section (mobile) |
| **Forms** | Full width on mobile, constrained width on desktop |

---

## 10. Animation Specification

### 10.1 Framer Motion Usage

| Animation | Trigger | Properties |
|-----------|---------|-----------|
| **Page Transitions** | Route change | Fade in/out |
| **Product Card Hover** | Mouse enter | Scale up, shadow increase |
| **Cart Badge Bump** | Item added to cart | Scale 1 → 1.2 → 1 (200ms) |
| **Arrow Shift** | CTA button hover | Arrow icon translates right 4px |
| **Category Card Hover** | Mouse enter | Image scale, orange link animation |
| **Notification Dropdown** | Toggle open | Fade + slide down |
| **Toast Appearance** | Notification event | Slide in from right |

### 10.2 CSS Animations

| Animation | Duration | Behavior |
|-----------|----------|----------|
| **Offer Marquee** | 25s linear infinite | Horizontal scroll of offer banners |
| **Loading Spinner** | `animate-spin` | Continuous rotation for loading states |

---

## 11. Error & Loading States

### 11.1 Loading Patterns

| State | Visual |
|-------|--------|
| **Page Loading** | Centered spinner with "Loading..." text |
| **Button Loading** | Disabled button with "Processing..." text |
| **Inline Loading** | Small spinner next to the loading element |

### 11.2 Error Handling

| Error Type | Display Method |
|-----------|---------------|
| **API Errors** | Toast notification (red, bottom-right) |
| **Form Validation** | Inline error message below the field |
| **Auth Errors** | Error message above the form |
| **Empty State** | Informative message with icon |
| **Network Errors** | Toast notification with retry guidance |

### 11.3 Toast Configuration

```jsx
<ToastContainer position="bottom-right" />
```

Types: `toast.success()`, `toast.error()`, `toast.info()`

---

## 12. Currency & Localization

| Aspect | Implementation |
|--------|---------------|
| **Currency** | Indian Rupees (₹) |
| **Formatting** | Locale-aware number formatting |
| **Price Display** | `₹{price.toFixed(2)}` or `toLocaleString('en-IN')` |
| **Language** | English (single language) |

---

> **Document End** — This frontend spec should be updated as new components and features are added.
