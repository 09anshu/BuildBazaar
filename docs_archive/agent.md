# BuildBazar - AI Agent Instructions (agent.md)

This document provides guidelines, constraints, and instructions for any AI agent interacting with the BuildBazar repository.

## 1. Project Context
- **Name**: BuildBazar
- **Domain**: Construction Equipment E-Commerce Platform
- **Stack**: MERN (MongoDB, Express, React 19, Node.js)
- **Key Focus**: Role-Based Access Control (RBAC), Real-Time Notifications (Socket.IO), and a comprehensive Shopping/Enquiry lifecycle.

## 2. Technology Stack & Guidelines

### Frontend (React)
- **Core**: React 19, React Router DOM 7.
- **State Management**: Redux Toolkit is strictly used for global state. Feature slices reside in `client/src/store/slices/`.
- **Styling**: Tailwind CSS 3. Do not use plain CSS unless absolutely necessary (modifying `index.css` or `App.css`).
- **Icons & Animations**: Use `lucide-react` for icons and `framer-motion` for animations.
- **Data Fetching**: Use Axios for making API calls.
- **Sockets**: `socket.io-client` handles real-time updates (notifications, live chat).
- **Current visual direction**: keep the industrial dark navbar, orange accents, compact outlined controls, construction hero banner, and the simpler classic product card style consistent across pages.

### Backend (Node.js/Express)
- **Framework**: Express 5.2.1.
- **Database ODM**: Mongoose 9.3.3.
- **Authentication**: JWT stored in local storage on the client, passed as a Bearer token in requests. 
- **Error Handling**: Use `express-async-handler` to wrap async route controllers. No need for explicit try/catch blocks.
- **Real-Time**: Socket.IO is attached to the HTTP server and available on the `req` object in controllers (`req.io`).

## 3. Architecture Constraints

### Role-Based Access Control (RBAC)
There are exactly 5 user roles: `customer`, `seller`, `admin`, `sales`, `support`.
- **Customer**: Standard buyer.
- **Seller**: Can manage their own products and standard orders.
- **Admin**: Full access.
- **Sales**: Manages enquiries, quotes, and offers.
- **Support**: Manages tickets, live chat, and order tracking/cancellations.
*Always enforce access control using the appropriate middleware (`admin`, `seller`, `sales`, `support`) from `server/middleware/authMiddleware.js` before writing any new API route.*

### Real-Time Constraints
Whenever modifying an entity that triggers a notification (e.g., Order Status Change, Enquiry Quote), you **must** use the Notification model and emit the event via Socket.IO using `req.io.to(userId).emit('new_notification', data)`.

## 4. Development Workflow

- **Installation**: Run `npm run install-all` from the root to install root, server, and client dependencies.
- **Running Locally**: Use `npm start` in the root directory to run both servers concurrently via `concurrently`.
- **Backend Only**: `npm run server`
- **Frontend Only**: `npm run client`
- **Environment Variables**: Create `.env` in the `server` folder with `PORT`, `MONGO_URI`, `JWT_SECRET`, `NODE_ENV`.

## 5. Coding Standards
- **Component Structure**: Keep components modular in `client/src/components/`.
- **Pages**: Top-level views should go in `client/src/pages/`.
- **Controllers**: Keep routes thin. Business logic goes into `server/controllers/`.
- **Formatting**: Maintain the existing Prettier/ESLint standards implicitly. Avoid polluting unrelated lines of code when making modifications.
