# BuildBazar - Project Memory & Architecture (memory.md)

This file contains the persistent architectural knowledge and current state of the BuildBazar project. Refer to this document to understand relationships between entities, directory structures, and the high-level roadmap.

## 1. High-Level Architecture
BuildBazar is a MERN stack application structured as a monorepo with `client/` and `server/` directories.
- **Client**: Runs on port 3000 (React 19).
- **Server**: Runs on port 5000 (Express 5).
- **Real-Time Layer**: Handled by Socket.IO natively integrated into the Express server.

## 2. Directory Structure Overview
```
construction_equip/
├── client/                      
│   ├── src/
│   │   ├── components/      # Reusable UI (Navbar, ProductCard, Chatbot)
│   │   ├── pages/           # Route views (Dashboards, Auth, Shop)
│   │   ├── store/           # Redux setup & slices (auth, cart, order, etc.)
│   │   └── utils/           # Helper functions (socket.js)
├── server/                      
│   ├── config/              # MongoDB connection
│   ├── controllers/         # API Business Logic
│   ├── middleware/          # Auth guards & error handling
│   ├── models/              # Mongoose Schemas
│   ├── routes/              # Express Router definitions
│   └── uploads/             # Static product images
├── Dashboard_Roles_Breakdown.md
├── RBAC_Implementation_Plan.md
├── architecture.md
├── socket_implementation_plan.md
└── skills.md
```

## 3. Database Models

1. **User**: `name`, `email`, `password`, `role` (customer, seller, admin, sales, support), `address`.
2. **Product**: `name`, `image`, `brand`, `category`, `price`, `countInStock`, `wholesaleTiers`, embedded `reviews`.
3. **Order**: Handles both Standard eCommerce orders and Bulk Enquiries. Includes status pipelines (`Pending`, `Paid`, `Delivered`) and Enquiry pipelines (`Pending`, `Quoted`, `Countered`, `Won`, `Lost`).
4. **Notification**: `user` (recipient), `type`, `message`, `link`, `isRead`.
5. **Offer**: Promotional discount codes.
6. **Ticket**: Support ticketing system with embedded messages.
7. **FAQ**: Content management for support pages.
8. **ChatSession**: Live chat data for Socket.IO.
9. **ActivityLog**: Audit trail for sensitive staff actions.

## 4. Key Systems

### Role-Based Dashboards
- **Admin Panel** (`/dashboard`): Global overview, full product/order CRUD, user management.
- **Sales Panel** (`/sales/dashboard`): Kanban board for enquiries, live sheets, offer management.
- **Support Panel** (`/support/dashboard`): Order tracking, refund management, live chat, ticketing, activity logs.

### Real-Time Socket Events
- `joinRoom(userId)`: For personal notifications.
- `joinSalesRoom()`, `joinSupportRoom()`: Role-specific broadcasting.
- `new_notification`: Sent when order status changes or quotes arrive.
- Live Chat events: `request_chat`, `chat_assigned`, `receive_message`.

### E-Commerce Flow
- Cart is managed in Redux (`cartSlice.js`).
- Checkout flow: `Cart` -> `Shipping` -> `Payment Method` -> `Place Order`.
- Bulk enquires bypass standard payment, routing to the Sales dashboard for manual quoting.

### Current UI Refresh
- Navbar uses a dark industrial style with orange accents, compact outlined controls, and the category row below the main header row.
- Homepage hero uses a construction-site banner image, orange CTA buttons, and a white four-panel feature strip directly beneath the hero.
- Live offer marquee sits above the homepage content, while product cards remain on the simpler classic layout with aligned CTAs.
- Contact Page uses a 12-column Bento Grid layout with a custom centered modal for submission feedback.
- Footer spans full-width with functional routing links.
- Global toast notifications (`react-toastify`) have been completely removed in favor of standard console logs and custom modals for a cleaner UI.

## 5. API Reference Summary
- **Auth**: `/api/users/login`, `/api/users/register`, `/api/users/profile`
- **Products**: `/api/products` (GET, POST, PUT, DELETE)
- **Orders**: `/api/orders` (Standard orders), `/api/orders/enquiries` (Sales pipeline)
- **Notifications**: `/api/notifications/unread-count`, `/api/notifications/read-all`
- **Support**: `/api/tickets`, `/api/chat-sessions`

## 6. Known Integrations
- **Multer**: Handles multipart/form-data for image uploads via `/api/upload`.
- **JWT**: Stateless session management with 30-day token expiry.
- **Redux**: Strongly typed global state management using standard Toolkit slices.

*(End of Memory. Do not append temporary chat logs here.)*
