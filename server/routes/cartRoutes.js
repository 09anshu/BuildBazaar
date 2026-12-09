const express = require('express');
const router = express.Router();
const {
  getCart,
  upsertCartItem,
  removeCartItem,
  updateCartMeta,
  clearUserCart,
  mergeCart,
} = require('../controllers/cartController');
const { protect } = require('../middleware/authMiddleware');

router.route('/').get(protect, getCart).delete(protect, clearUserCart);
router.route('/items').post(protect, upsertCartItem).put(protect, upsertCartItem);
router.route('/items/:productId').delete(protect, removeCartItem);
router.route('/meta').put(protect, updateCartMeta);
router.route('/merge').post(protect, mergeCart);

module.exports = router;
