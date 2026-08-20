# RBAC & Sub-Admin Panels Implementation Plan

This plan outlines the architecture for introducing Role-Based Access Control (RBAC) to support dedicated Sales and Customer Care sub-admin panels, alongside an Offer Management system.

## Proposed Changes

---

### Database Models & Security

#### [MODIFY] [User.js](file:///c:/Users/anshu/Desktop/construction_equip/server/models/User.js)
- Replace `isAdmin` boolean with a `role` field.
```javascript
role: { 
  type: String, 
  enum: ['customer', 'admin', 'sales', 'support'], 
  default: 'customer' 
}
```

#### [NEW] [Offer.js](file:///c:/Users/anshu/Desktop/construction_equip/server/models/Offer.js)
- Create a new model to store promotional offers, managed by Sales.
```javascript
const offerSchema = mongoose.Schema({
  title: { type: String, required: true },
  discountCode: { type: String, unique: true },
  discountPercent: { type: Number },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });
```

#### [MODIFY] [authMiddleware.js](file:///c:/Users/anshu/Desktop/construction_equip/server/middleware/authMiddleware.js)
- Create `sales` middleware (`req.user.role === 'sales' || req.user.role === 'admin'`).
- Create `support` middleware (`req.user.role === 'support' || req.user.role === 'admin'`).

---

### Backend API Controllers & Routes

#### [NEW] [offerController.js](file:///c:/Users/anshu/Desktop/construction_equip/server/controllers/offerController.js) & [offerRoutes.js](file:///c:/Users/anshu/Desktop/construction_equip/server/routes/offerRoutes.js)
- Endpoints: `createOffer`, `getOffers`, `updateOffer`, `deleteOffer`.
- Protect routes with the new `sales` middleware.

#### [MODIFY] [orderRoutes.js](file:///c:/Users/anshu/Desktop/construction_equip/server/routes/orderRoutes.js) & [userRoutes.js](file:///c:/Users/anshu/Desktop/construction_equip/server/routes/userRoutes.js)
- Update route protections so `sales` can access Enquiries, and `support` can lookup user profiles and standard orders.

---

### Frontend UI & Components

#### [MODIFY] [Header.js](file:///c:/Users/anshu/Desktop/construction_equip/client/src/components/Header.js)
- Update the dropdown logic. 
- If `role === 'admin'`, show Admin tools. 
- If `role === 'sales'`, show "Sales Tools".
- If `role === 'support'`, show "Support Tools".

#### [NEW] [SalesDashboard.js](file:///c:/Users/anshu/Desktop/construction_equip/client/src/pages/SalesDashboard.js)
- **Quotes Kanban**: A visual interface to view and manage bulk enquiries.
- **Offer Management**: A section to create, toggle, and delete promotional discount codes and banners.

#### [NEW] [SupportDashboard.js](file:///c:/Users/anshu/Desktop/construction_equip/client/src/pages/SupportDashboard.js)
- **Global Lookup**: A search bar to find users by email.
- **Order Tracking**: A table to view standard orders and quickly change their delivery status.

#### [MODIFY] [App.js](file:///c:/Users/anshu/Desktop/construction_equip/client/src/App.js)
- Register the new routes (`/admin/sales`, `/admin/support`) and wrap them in role-checking logic.

## Verification Plan

### Manual Verification
1. Create 3 test accounts: one Sales, one Support, one Admin.
2. Log in as Sales and verify access to the Sales Dashboard, ability to see enquiries, and ability to create a new Discount Offer.
3. Attempt to access Admin routes as Sales (should fail with 401 Not Authorized).
4. Log in as Support and verify access to the Support Dashboard, ability to look up users, but inability to access the Offer management.

> [!IMPORTANT]
> **User Review Required**
> 
> Please review the plan above. This is a massive upgrade that fundamentally changes how permissions work across the app. 
> If you approve of this architecture, click **Proceed** and I will begin the execution phase immediately!
