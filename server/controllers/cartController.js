const asyncHandler = require('express-async-handler');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const Offer = require('../models/Offer');
const { getRedisClient, isRedisReady } = require('../config/redis');

const CART_TTL_SECONDS = 30 * 24 * 60 * 60; // 30 days

// In-memory fallback used only when Redis is unavailable
const memoryCartStore = new Map();

const itemsKey = (userId) => `cart:items:${userId}`;
const metaKey = (userId) => `cart:meta:${userId}`;

const DEFAULT_META = {
  shippingAddress: {},
  paymentMethod: 'PayPal',
  appliedCouponCode: null,
  orderNotes: '',
};

const readRawCart = async (userId) => {
  if (isRedisReady()) {
    const client = getRedisClient();
    const [rawItems, rawMeta] = await Promise.all([
      client.hgetall(itemsKey(userId)),
      client.get(metaKey(userId)),
    ]);

    const itemsMap = {};
    for (const [productId, qtyStr] of Object.entries(rawItems || {})) {
      const qty = Number(qtyStr);
      if (Number.isFinite(qty) && qty > 0) {
        itemsMap[productId] = Math.floor(qty);
      }
    }

    let meta = { ...DEFAULT_META };
    if (rawMeta) {
      try {
        meta = { ...DEFAULT_META, ...JSON.parse(rawMeta) };
      } catch {
        meta = { ...DEFAULT_META };
      }
    }

    return { itemsMap, meta, storage: 'redis' };
  }

  const entry = memoryCartStore.get(userId) || {
    itemsMap: {},
    meta: { ...DEFAULT_META },
  };
  return {
    itemsMap: { ...entry.itemsMap },
    meta: { ...DEFAULT_META, ...entry.meta },
    storage: 'memory',
  };
};

const writeRawCart = async (userId, itemsMap, meta) => {
  const cleanMeta = { ...DEFAULT_META, ...meta };

  if (isRedisReady()) {
    const client = getRedisClient();
    const iKey = itemsKey(userId);
    const mKey = metaKey(userId);

    const pipeline = client.multi();
    pipeline.del(iKey);
    const entries = Object.entries(itemsMap).filter(([, qty]) => qty > 0);
    if (entries.length > 0) {
      const hashPayload = {};
      for (const [pid, qty] of entries) {
        hashPayload[pid] = String(Math.floor(qty));
      }
      pipeline.hset(iKey, hashPayload);
      pipeline.expire(iKey, CART_TTL_SECONDS);
    }
    pipeline.set(mKey, JSON.stringify(cleanMeta), 'EX', CART_TTL_SECONDS);
    await pipeline.exec();
    return;
  }

  memoryCartStore.set(userId, {
    itemsMap: { ...itemsMap },
    meta: cleanMeta,
  });
};

const computeTierPrice = (product, qty) => {
  let activePrice = product.price;
  if (Array.isArray(product.wholesaleTiers) && product.wholesaleTiers.length > 0) {
    const sortedTiers = [...product.wholesaleTiers].sort(
      (a, b) => b.minQuantity - a.minQuantity
    );
    for (const tier of sortedTiers) {
      if (qty >= tier.minQuantity) {
        activePrice = tier.price;
        break;
      }
    }
  }
  return activePrice;
};

/**
 * Hydrates stored product IDs & quantities against live MongoDB Product & Offer
 * documents, recalculates wholesale pricing, clamps stock, and returns warnings.
 */
const buildHydratedCart = async (userId) => {
  const { itemsMap, meta, storage } = await readRawCart(userId);
  const warnings = [];
  let mutated = false;

  const validIds = Object.keys(itemsMap).filter((id) =>
    mongoose.Types.ObjectId.isValid(id)
  );

  if (validIds.length !== Object.keys(itemsMap).length) {
    mutated = true;
    for (const id of Object.keys(itemsMap)) {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        delete itemsMap[id];
      }
    }
  }

  const products =
    validIds.length > 0
      ? await Product.find({ _id: { $in: validIds } }).lean()
      : [];
  const productById = new Map(products.map((p) => [p._id.toString(), p]));

  const cartItems = [];
  for (const productId of validIds) {
    const product = productById.get(productId);
    const requestedQty = itemsMap[productId];

    if (!product) {
      delete itemsMap[productId];
      mutated = true;
      warnings.push('An unavailable product was removed from your cart.');
      continue;
    }

    if (product.countInStock <= 0) {
      delete itemsMap[productId];
      mutated = true;
      warnings.push(`"${product.name}" is out of stock and was removed from your cart.`);
      continue;
    }

    let finalQty = Math.max(1, Math.floor(requestedQty));
    if (finalQty > product.countInStock) {
      finalQty = product.countInStock;
      itemsMap[productId] = finalQty;
      mutated = true;
      warnings.push(
        `Quantity for "${product.name}" was adjusted to available stock (${product.countInStock}).`
      );
    }

    cartItems.push({
      product: product._id.toString(),
      name: product.name,
      image: product.image,
      price: computeTierPrice(product, finalQty),
      basePrice: product.price,
      wholesaleTiers: product.wholesaleTiers || [],
      countInStock: product.countInStock,
      qty: finalQty,
    });
  }

  let appliedCoupon = null;
  if (meta.appliedCouponCode) {
    const offer = await Offer.findOne({
      discountCode: meta.appliedCouponCode,
      isActive: true,
    }).lean();

    const now = new Date();
    const cartProductIds = cartItems.map((i) => i.product);

    const isValidTime =
      offer && now >= new Date(offer.validFrom) && now <= new Date(offer.validUntil);

    let isApplicable = false;
    if (offer && isValidTime) {
      if (!offer.applicableProducts || offer.applicableProducts.length === 0) {
        isApplicable = true;
      } else {
        const offerProdIds = offer.applicableProducts.map((id) => id.toString());
        isApplicable = cartProductIds.some((id) => offerProdIds.includes(id));
      }
    }

    if (offer && isValidTime && (cartItems.length === 0 || isApplicable)) {
      appliedCoupon = {
        _id: offer._id,
        title: offer.title,
        discountCode: offer.discountCode,
        discountPercent: offer.discountPercent,
        applicableProducts: offer.applicableProducts,
      };
    } else {
      meta.appliedCouponCode = null;
      mutated = true;
      warnings.push('Your previously applied coupon is no longer valid and was removed.');
    }
  }

  if (mutated) {
    await writeRawCart(userId, itemsMap, meta);
  }

  return {
    cartItems,
    shippingAddress: meta.shippingAddress || {},
    paymentMethod: meta.paymentMethod || 'PayPal',
    appliedCoupon,
    orderNotes: meta.orderNotes || '',
    warnings,
    storage,
  };
};

// @desc    Get logged-in user's server-validated cart
// @route   GET /api/cart
// @access  Private
const getCart = asyncHandler(async (req, res) => {
  const userId = req.user._id.toString();
  const cart = await buildHydratedCart(userId);
  res.json(cart);
});

// @desc    Add or update an item in the user's Redis cart
// @route   PUT /api/cart/items
// @access  Private
const upsertCartItem = asyncHandler(async (req, res) => {
  const userId = req.user._id.toString();
  const { productId, qty } = req.body;

  if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
    res.status(400);
    throw new Error('Valid productId is required');
  }

  const numericQty = Number(qty);
  if (!Number.isFinite(numericQty)) {
    res.status(400);
    throw new Error('Valid quantity is required');
  }

  const { itemsMap, meta } = await readRawCart(userId);

  if (numericQty <= 0) {
    delete itemsMap[productId];
  } else {
    const product = await Product.findById(productId).select('countInStock name').lean();
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }
    if (product.countInStock <= 0) {
      res.status(400);
      throw new Error(`"${product.name}" is out of stock`);
    }
    itemsMap[productId] = Math.min(Math.floor(numericQty), product.countInStock);
  }

  await writeRawCart(userId, itemsMap, meta);
  const cart = await buildHydratedCart(userId);
  res.json(cart);
});

// @desc    Remove a single item from the user's Redis cart
// @route   DELETE /api/cart/items/:productId
// @access  Private
const removeCartItem = asyncHandler(async (req, res) => {
  const userId = req.user._id.toString();
  const { productId } = req.params;

  const { itemsMap, meta } = await readRawCart(userId);
  delete itemsMap[productId];

  await writeRawCart(userId, itemsMap, meta);
  const cart = await buildHydratedCart(userId);
  res.json(cart);
});

// @desc    Update cart metadata (shippingAddress, paymentMethod, orderNotes, appliedCouponCode)
// @route   PUT /api/cart/meta
// @access  Private
const updateCartMeta = asyncHandler(async (req, res) => {
  const userId = req.user._id.toString();
  const { shippingAddress, paymentMethod, orderNotes, appliedCouponCode } = req.body;

  const { itemsMap, meta } = await readRawCart(userId);

  if (shippingAddress !== undefined) {
    meta.shippingAddress = shippingAddress || {};
  }
  if (paymentMethod !== undefined) {
    meta.paymentMethod = paymentMethod || 'PayPal';
  }
  if (orderNotes !== undefined) {
    meta.orderNotes = String(orderNotes);
  }
  if (appliedCouponCode !== undefined) {
    meta.appliedCouponCode = appliedCouponCode || null;
  }

  await writeRawCart(userId, itemsMap, meta);
  const cart = await buildHydratedCart(userId);
  res.json(cart);
});

// @desc    Clear user's cart items, coupon, and order notes
// @route   DELETE /api/cart
// @access  Private
const clearUserCart = asyncHandler(async (req, res) => {
  const userId = req.user._id.toString();
  const { meta } = await readRawCart(userId);

  await writeRawCart(userId, {}, {
    ...meta,
    appliedCouponCode: null,
    orderNotes: '',
  });

  const cart = await buildHydratedCart(userId);
  res.json(cart);
});

// @desc    Merge guest localStorage cart into user's Redis cart on login
// @route   POST /api/cart/merge
// @access  Private
const mergeCart = asyncHandler(async (req, res) => {
  const userId = req.user._id.toString();
  const {
    cartItems = [],
    shippingAddress,
    paymentMethod,
    appliedCouponCode,
    orderNotes,
  } = req.body || {};

  const { itemsMap, meta } = await readRawCart(userId);

  if (Array.isArray(cartItems)) {
    for (const item of cartItems) {
      const pid = item?.product || item?.productId;
      const qty = Number(item?.qty);
      if (pid && mongoose.Types.ObjectId.isValid(pid) && Number.isFinite(qty) && qty > 0) {
        const existingQty = itemsMap[pid] || 0;
        itemsMap[pid] = Math.max(existingQty, Math.floor(qty));
      }
    }
  }

  if (shippingAddress && Object.keys(shippingAddress).length > 0 && Object.keys(meta.shippingAddress || {}).length === 0) {
    meta.shippingAddress = shippingAddress;
  }
  if (paymentMethod && (!meta.paymentMethod || meta.paymentMethod === 'PayPal')) {
    meta.paymentMethod = paymentMethod;
  }
  if (orderNotes && !meta.orderNotes) {
    meta.orderNotes = String(orderNotes);
  }
  if (appliedCouponCode && !meta.appliedCouponCode) {
    meta.appliedCouponCode = appliedCouponCode;
  }

  await writeRawCart(userId, itemsMap, meta);
  const cart = await buildHydratedCart(userId);
  res.json(cart);
});

module.exports = {
  getCart,
  upsertCartItem,
  removeCartItem,
  updateCartMeta,
  clearUserCart,
  mergeCart,
};
