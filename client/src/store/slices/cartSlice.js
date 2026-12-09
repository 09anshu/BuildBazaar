import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import { logout } from './authSlice';

const readStorageJson = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const cartItemsFromStorage = readStorageJson('cartItems', []);
const shippingAddressFromStorage = readStorageJson('shippingAddress', {});
const appliedCouponFromStorage = readStorageJson('appliedCoupon', null);
const orderNotesFromStorage = localStorage.getItem('orderNotes') || '';

const persistCartToStorage = ({ cartItems, shippingAddress, appliedCoupon, orderNotes }) => {
  if (cartItems !== undefined) {
    localStorage.setItem('cartItems', JSON.stringify(cartItems));
  }
  if (shippingAddress !== undefined) {
    localStorage.setItem('shippingAddress', JSON.stringify(shippingAddress));
  }
  if (appliedCoupon !== undefined) {
    if (appliedCoupon) {
      localStorage.setItem('appliedCoupon', JSON.stringify(appliedCoupon));
    } else {
      localStorage.removeItem('appliedCoupon');
    }
  }
  if (orderNotes !== undefined) {
    if (orderNotes) {
      localStorage.setItem('orderNotes', orderNotes);
    } else {
      localStorage.removeItem('orderNotes');
    }
  }
};

const authHeaders = (getState) => {
  const token = getState().auth?.userInfo?.token;
  if (!token) return null;
  return { headers: { Authorization: `Bearer ${token}` } };
};

let notesSyncTimer = null;

export const fetchServerCart = createAsyncThunk(
  'cart/fetchServerCart',
  async (_, { getState, rejectWithValue }) => {
    const config = authHeaders(getState);
    if (!config) return rejectWithValue('Not authenticated');
    try {
      const { data } = await axios.get('/api/cart', config);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const mergeServerCart = createAsyncThunk(
  'cart/mergeServerCart',
  async (_, { getState, rejectWithValue }) => {
    const config = authHeaders(getState);
    if (!config) return rejectWithValue('Not authenticated');
    try {
      const { cart } = getState();
      const { data } = await axios.post(
        '/api/cart/merge',
        {
          cartItems: cart.cartItems,
          shippingAddress: cart.shippingAddress,
          paymentMethod: cart.paymentMethod,
          appliedCouponCode: cart.appliedCoupon?.discountCode || null,
          orderNotes: cart.orderNotes || '',
        },
        config
      );
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    cartItems: cartItemsFromStorage,
    shippingAddress: shippingAddressFromStorage,
    paymentMethod: 'PayPal',
    appliedCoupon: appliedCouponFromStorage,
    orderNotes: orderNotesFromStorage,
    warnings: [],
    syncing: false,
  },
  reducers: {
    _hydrateFromServer: (state, action) => {
      const data = action.payload || {};
      state.cartItems = data.cartItems || [];
      state.shippingAddress = data.shippingAddress || state.shippingAddress || {};
      state.paymentMethod = data.paymentMethod || state.paymentMethod || 'PayPal';
      state.appliedCoupon = data.appliedCoupon || null;
      state.orderNotes = data.orderNotes ?? '';
      if (Array.isArray(data.warnings) && data.warnings.length > 0) {
        state.warnings = data.warnings;
      }
      persistCartToStorage({
        cartItems: state.cartItems,
        shippingAddress: state.shippingAddress,
        appliedCoupon: state.appliedCoupon,
        orderNotes: state.orderNotes,
      });
    },
    _addToCartLocal: (state, action) => {
      let item = { ...action.payload };
      const existItem = state.cartItems.find((x) => x.product === item.product);

      if (item.wholesaleTiers && item.wholesaleTiers.length > 0) {
        const sortedTiers = [...item.wholesaleTiers].sort((a, b) => b.minQuantity - a.minQuantity);
        let activePrice = item.basePrice || item.price;
        for (let tier of sortedTiers) {
          if (item.qty >= tier.minQuantity) {
            activePrice = tier.price;
            break;
          }
        }
        item.price = activePrice;
      }

      if (existItem) {
        state.cartItems = state.cartItems.map((x) =>
          x.product === existItem.product ? item : x
        );
      } else {
        state.cartItems.push(item);
      }
      localStorage.setItem('cartItems', JSON.stringify(state.cartItems));
    },
    _removeFromCartLocal: (state, action) => {
      state.cartItems = state.cartItems.filter((x) => x.product !== action.payload);
      localStorage.setItem('cartItems', JSON.stringify(state.cartItems));
    },
    _saveShippingAddressLocal: (state, action) => {
      state.shippingAddress = action.payload;
      localStorage.setItem('shippingAddress', JSON.stringify(action.payload));
    },
    _savePaymentMethodLocal: (state, action) => {
      state.paymentMethod = action.payload;
    },
    _saveOrderNotesLocal: (state, action) => {
      state.orderNotes = action.payload;
      localStorage.setItem('orderNotes', action.payload);
    },
    _clearCartLocal: (state) => {
      state.cartItems = [];
      state.appliedCoupon = null;
      state.orderNotes = '';
      state.warnings = [];
      localStorage.removeItem('cartItems');
      localStorage.removeItem('appliedCoupon');
      localStorage.removeItem('orderNotes');
    },
    _applyCouponLocal: (state, action) => {
      state.appliedCoupon = action.payload;
      localStorage.setItem('appliedCoupon', JSON.stringify(action.payload));
    },
    _removeCouponLocal: (state) => {
      state.appliedCoupon = null;
      localStorage.removeItem('appliedCoupon');
    },
    clearCartWarnings: (state) => {
      state.warnings = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchServerCart.pending, (state) => {
        state.syncing = true;
      })
      .addCase(fetchServerCart.fulfilled, (state, action) => {
        state.syncing = false;
        cartSlice.caseReducers._hydrateFromServer(state, action);
      })
      .addCase(fetchServerCart.rejected, (state) => {
        state.syncing = false;
      })
      .addCase(mergeServerCart.pending, (state) => {
        state.syncing = true;
      })
      .addCase(mergeServerCart.fulfilled, (state, action) => {
        state.syncing = false;
        cartSlice.caseReducers._hydrateFromServer(state, action);
      })
      .addCase(mergeServerCart.rejected, (state) => {
        state.syncing = false;
      })
      .addCase(logout, (state) => {
        if (notesSyncTimer) {
          clearTimeout(notesSyncTimer);
          notesSyncTimer = null;
        }
        cartSlice.caseReducers._clearCartLocal(state);
      });
  },
});

const {
  _hydrateFromServer,
  _addToCartLocal,
  _removeFromCartLocal,
  _saveShippingAddressLocal,
  _savePaymentMethodLocal,
  _saveOrderNotesLocal,
  _clearCartLocal,
  _applyCouponLocal,
  _removeCouponLocal,
} = cartSlice.actions;

export const { clearCartWarnings } = cartSlice.actions;

export const addToCart = (item) => async (dispatch, getState) => {
  dispatch(_addToCartLocal(item));
  const config = authHeaders(getState);
  if (!config) return;
  try {
    const { data } = await axios.put(
      '/api/cart/items',
      { productId: item.product, qty: item.qty },
      config
    );
    dispatch(_hydrateFromServer(data));
  } catch (err) {
    console.warn('Cart sync (addToCart) failed:', err.response?.data?.message || err.message);
  }
};

export const removeFromCart = (productId) => async (dispatch, getState) => {
  dispatch(_removeFromCartLocal(productId));
  const config = authHeaders(getState);
  if (!config) return;
  try {
    const { data } = await axios.delete(`/api/cart/items/${productId}`, config);
    dispatch(_hydrateFromServer(data));
  } catch (err) {
    console.warn('Cart sync (removeFromCart) failed:', err.response?.data?.message || err.message);
  }
};

export const saveShippingAddress = (shippingAddress) => async (dispatch, getState) => {
  dispatch(_saveShippingAddressLocal(shippingAddress));
  const config = authHeaders(getState);
  if (!config) return;
  try {
    const { data } = await axios.put('/api/cart/meta', { shippingAddress }, config);
    dispatch(_hydrateFromServer(data));
  } catch (err) {
    console.warn('Cart sync (saveShippingAddress) failed:', err.response?.data?.message || err.message);
  }
};

export const savePaymentMethod = (paymentMethod) => async (dispatch, getState) => {
  dispatch(_savePaymentMethodLocal(paymentMethod));
  const config = authHeaders(getState);
  if (!config) return;
  try {
    const { data } = await axios.put('/api/cart/meta', { paymentMethod }, config);
    dispatch(_hydrateFromServer(data));
  } catch (err) {
    console.warn('Cart sync (savePaymentMethod) failed:', err.response?.data?.message || err.message);
  }
};

export const saveOrderNotes = (orderNotes) => async (dispatch, getState) => {
  dispatch(_saveOrderNotesLocal(orderNotes));
  const config = authHeaders(getState);
  if (!config) return;

  if (notesSyncTimer) {
    clearTimeout(notesSyncTimer);
  }
  notesSyncTimer = setTimeout(async () => {
    const latestConfig = authHeaders(getState);
    if (!latestConfig) return;
    try {
      await axios.put('/api/cart/meta', { orderNotes }, latestConfig);
    } catch (err) {
      console.warn('Cart sync (saveOrderNotes) failed:', err.response?.data?.message || err.message);
    }
  }, 500);
};

export const clearCart = () => async (dispatch, getState) => {
  if (notesSyncTimer) {
    clearTimeout(notesSyncTimer);
    notesSyncTimer = null;
  }
  dispatch(_clearCartLocal());
  const config = authHeaders(getState);
  if (!config) return;
  try {
    await axios.delete('/api/cart', config);
  } catch (err) {
    console.warn('Cart sync (clearCart) failed:', err.response?.data?.message || err.message);
  }
};

export const applyCoupon = (coupon) => async (dispatch, getState) => {
  dispatch(_applyCouponLocal(coupon));
  const config = authHeaders(getState);
  if (!config) return;
  try {
    const { data } = await axios.put(
      '/api/cart/meta',
      { appliedCouponCode: coupon?.discountCode || null },
      config
    );
    dispatch(_hydrateFromServer(data));
  } catch (err) {
    console.warn('Cart sync (applyCoupon) failed:', err.response?.data?.message || err.message);
  }
};

export const removeCoupon = () => async (dispatch, getState) => {
  dispatch(_removeCouponLocal());
  const config = authHeaders(getState);
  if (!config) return;
  try {
    const { data } = await axios.put('/api/cart/meta', { appliedCouponCode: null }, config);
    dispatch(_hydrateFromServer(data));
  } catch (err) {
    console.warn('Cart sync (removeCoupon) failed:', err.response?.data?.message || err.message);
  }
};

export default cartSlice.reducer;
