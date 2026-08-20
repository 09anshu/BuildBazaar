# Implement Real-Time Updates with Socket.IO

This plan details the implementation of real-time functionality across your application using Socket.IO. This will allow actions like a Sales Rep updating a quote price to reflect instantly on the Customer's screen, and a Customer accepting an offer to instantly update the Sales Dashboard. 

**Additionally, it includes Real-Time Order Tracking (live status updates for shipped/delivered orders) and Real-Time Notifications (bell alerts without refreshing the page).**

## User Review Required
> [!IMPORTANT]
> The backend will require the `socket.io` package and the frontend will require the `socket.io-client` package. This requires stopping both current servers and installing new NPM packages.

## Open Questions
> [!NOTE]
> **Data Privacy (Rooms vs. Broadcast):** When a quote is updated, we shouldn't broadcast that new price to *all* connected users, only to the Sales Reps and the specific Customer the quote belongs to. 
> I propose we implement "Socket Rooms" where a user joins a private room based on their User ID when they log in. This way, we only emit quote updates directly to `req.io.to(userId).emit(...)`. Let me know if you approve this approach!

## Proposed Changes

### 1. Server Configuration & Setup
We need to modify the server entry point to wrap Express in a standard Node HTTP server, attach Socket.IO, and inject it globally into the Express request cycle.

#### [MODIFY] [server.js](file:///c:/Users/anshu/Desktop/construction_equip/server/server.js)
- Import `http` and `socket.io`.
- Create an HTTP server and pass the Express app.
- Initialize `new Server(server, { cors: ... })`.
- Add middleware: `app.use((req, res, next) => { req.io = io; next(); });`
- Set up connection listeners and room joining logic (e.g., `socket.on('joinRoom', (userId) => socket.join(userId))`).
- Change `app.listen` to `server.listen`.

### 2. Emitting Events from Controllers
We will update key controllers to emit real-time events whenever data is created, updated, or deleted.

#### [MODIFY] [orderController.js](file:///c:/Users/anshu/Desktop/construction_equip/server/controllers/orderController.js)
- **Quotes:** In the function where Sales updates a quote, add: `req.io.to(order.user.toString()).emit('quoteUpdated', updatedOrder)`.
- **Quote Status:** When a Customer accepts/declines a quote, emit an event to a dedicated `'sales'` room: `req.io.to('sales').emit('enquiryStatusChanged', updatedOrder)`.
- **Order Tracking:** When an admin updates an order status (e.g., to "Shipped"), emit: `req.io.to(order.user.toString()).emit('orderStatusChanged', updatedOrder)`.

#### [MODIFY] [offerController.js](file:///c:/Users/anshu/Desktop/construction_equip/server/controllers/offerController.js)
- When a global offer is created/updated/deleted, broadcast to all users: `req.io.emit('offerListUpdated')`.

#### [MODIFY] [notificationController.js](file:///c:/Users/anshu/Desktop/construction_equip/server/controllers/notificationController.js) (or wherever notifications are generated)
- **Real-Time Notifications:** Whenever a new notification is saved to the DB for a user, instantly emit it: `req.io.to(userId).emit('newNotification', newNotificationObj)`.

### 3. Client Setup & Socket Initialization
We need a centralized place on the frontend to manage the WebSocket connection.

#### [NEW] [socket.js](file:///c:/Users/anshu/Desktop/construction_equip/client/src/utils/socket.js)
- Create a reusable socket connection singleton that connects to `http://localhost:5000`.

#### [MODIFY] [App.js](file:///c:/Users/anshu/Desktop/construction_equip/client/src/App.js)
- Inside a `useEffect` watching the `userInfo` state, trigger `socket.emit('joinRoom', userInfo._id)` so the backend knows where to route private messages.
- Also join the `'sales'` room if `userInfo.role === 'sales'`.

### 4. Listening to Events in React Components
We will update the specific pages where data should be dynamic.

#### [MODIFY] [SalesDashboard.js](file:///c:/Users/anshu/Desktop/construction_equip/client/src/pages/SalesDashboard.js)
- Import `socket`.
- Add `useEffect` to listen for `'enquiryStatusChanged'` and `'newEnquiry'`.
- When triggered, automatically update the local `enquiries` state (or refetch `fetchEnquiries()`) so the dashboard updates live.

#### [MODIFY] [MyOrdersPage.js](file:///c:/Users/anshu/Desktop/construction_equip/client/src/pages/MyOrdersPage.js)
- **Quote Updates:** Add `useEffect` to listen for `'quoteUpdated'`. Update the customer's local list of orders dynamically so they see the quoted price immediately.
- **Order Tracking:** Listen for `'orderStatusChanged'`. When an admin ships the order, the customer's order list updates instantly without a page refresh.

#### [MODIFY] [Navbar.js](file:///c:/Users/anshu/Desktop/construction_equip/client/src/components/Navbar.js) (or Header component)
- **Real-Time Notifications:** Import `socket`. Listen for `'newNotification'`. When triggered, pop a Toast message and increment the unread notification badge count (`+1`) instantly.

## Verification Plan

### Automated Tests
- None strictly required, though verifying server boots without port conflicts is necessary.

### Manual Verification
1. I will run `npm install socket.io` and `npm install socket.io-client`.
2. I will implement the code changes.
3. You can verify by opening two browser windows side-by-side:
   - Window 1: Logged in as a **Sales Admin** (viewing Sales Dashboard or Order Management).
   - Window 2: Logged in as a **Customer** (viewing My Orders).
4. **Quotes:** Update a quote price in Window 1. You should see the exact quote update instantly in Window 2 without pressing refresh.
5. **Acceptance:** Accept the quote in Window 2. You should see the status change to "Accepted" instantly in Window 1.
6. **Order Tracking:** Update an order status to "Shipped" in Window 1. Window 2's status should instantly change.
7. **Notifications:** Trigger a notification in Window 1; Window 2's notification bell should instantly show a red badge.
