import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart, removeFromCart, applyCoupon, removeCoupon, clearCart, saveOrderNotes, clearCartWarnings } from '../store/slices/cartSlice';
import { validateCoupon } from '../store/slices/offerSlice';
import { createEnquiry } from '../store/slices/orderSlice';
import { Trash2, ChevronLeft, ShieldCheck, Tag, Check } from 'lucide-react';
import getImageUrl from '../utils/getImageUrl';

const CartPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { cartItems, appliedCoupon, shippingAddress, paymentMethod, orderNotes: cartOrderNotes, warnings } = useSelector((state) => state.cart);
  const { validatingCoupon } = useSelector((state) => state.offers);
  const { userInfo } = useSelector((state) => state.auth);
  
  const [couponCode, setCouponCode] = useState('');
  const [orderNotes, setOrderNotes] = useState(cartOrderNotes || '');
  const [quoteError, setQuoteError] = useState('');
  const [notesSaved, setNotesSaved] = useState(false);

  useEffect(() => {
    setOrderNotes(cartOrderNotes || '');
  }, [cartOrderNotes]);

  const handleNotesChange = (val) => {
    setOrderNotes(val);
    dispatch(saveOrderNotes(val));
    if (notesSaved) setNotesSaved(false);
  };

  const handleSaveNotes = (e) => {
    e.preventDefault();
    dispatch(saveOrderNotes(orderNotes));
    setNotesSaved(true);
    setTimeout(() => setNotesSaved(false), 2500);
  };

  const removeFromCartHandler = (id) => {
    dispatch(removeFromCart(id));
  };

  const checkoutHandler = () => {
    dispatch(saveOrderNotes(orderNotes));
    navigate('/login?redirect=/shipping');
  };

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponCode) return;

    const productIds = cartItems.map(item => item.product);
    try {
      const resultAction = await dispatch(validateCoupon({ code: couponCode, productIds }));
      if (validateCoupon.fulfilled.match(resultAction)) {
        dispatch(applyCoupon(resultAction.payload));
        setCouponCode('');
      } else {
        console.error(resultAction.payload || 'Invalid coupon code');
      }
    } catch (err) {
      console.error('Failed to validate coupon');
    }
  };

  const handleRemoveCoupon = () => {
    dispatch(removeCoupon());
  };

  const handleRequestQuote = async () => {
    if (!userInfo) {
      navigate('/login?redirect=/cart');
      return;
    }

    try {
      setQuoteError('');
      const result = await dispatch(createEnquiry({ 
        orderItems: cartItems, 
        customNotes: orderNotes,
        shippingAddress,
        paymentMethod
      })).unwrap();
      dispatch(clearCart());
      navigate(`/order/${result._id}`);
    } catch (err) {
      setQuoteError(err || 'Failed to request quote');
    }
  };

  const itemsPrice = cartItems.reduce((acc, item) => acc + item.qty * item.price, 0);

  // Calculate discount based on applicable products
  let discountAmount = 0;
  if (appliedCoupon) {
    const applicableCartTotal = cartItems.reduce((acc, item) => {
      // If no applicable products specified, it's site-wide
      if (appliedCoupon.applicableProducts.length === 0 || appliedCoupon.applicableProducts.includes(item.product)) {
        return acc + item.qty * item.price;
      }
      return acc;
    }, 0);
    
    discountAmount = (applicableCartTotal * appliedCoupon.discountPercent) / 100;
  }

  const finalPrice = itemsPrice - discountAmount;
  const totalItems = cartItems.reduce((acc, item) => acc + item.qty, 0);
  const taxAmount = finalPrice * 0.08;
  const totalBags = cartItems.reduce((acc, item) => {
    return item.name.toLowerCase().includes('bag') ? acc + item.qty : acc;
  }, 0);
  const bagFreight = Math.ceil(totalBags / 50) * 500;
  const baseFreight = 1500;
  const freightEst = baseFreight + bagFreight;
  const grandTotal = finalPrice + taxAmount + freightEst;

  return (
    <div className="bg-background text-on-background font-body-md min-h-screen flex flex-col">
      <main className="flex-grow max-w-[1280px] mx-auto w-full px-margin-mobile md:px-margin-desktop py-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter">
        {/* Page Title */}
        <div className="lg:col-span-12 mb-sm">
          <h1 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-primary tracking-tight">Procurement Cart</h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-xs">Review your selected industrial equipment and materials.</p>
        </div>

        {/* Left Column: Cart Items */}
        <div className="lg:col-span-8 flex flex-col space-y-md">
          {warnings && warnings.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-lg p-4 flex items-start justify-between gap-4">
              <div className="text-sm space-y-1">
                {warnings.map((w, idx) => (
                  <p key={idx}>{w}</p>
                ))}
              </div>
              <button
                type="button"
                onClick={() => dispatch(clearCartWarnings())}
                className="text-xs font-bold uppercase tracking-wider text-amber-800 hover:underline flex-shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}
          {cartItems.length === 0 ? (
            <div className="text-center py-12 bg-surface-container-lowest border border-outline-variant rounded-lg p-md">
              <p className="text-xl mb-4 font-headline-md text-on-surface">Your Procurement Cart is empty.</p>
              <Link to="/" className="text-primary hover:underline flex items-center justify-center font-label-sm uppercase">
                <span className="material-symbols-outlined text-[16px] mr-1" data-icon="chevron_left">chevron_left</span>
                Continue Shopping
              </Link>
            </div>
          ) : (
            <>
              {cartItems.map((item) => (
                <div key={item.product} className="bg-surface-container-lowest border border-outline-variant rounded-lg p-md flex flex-col sm:flex-row gap-gutter hover:border-[#CBD5E1] transition-colors relative overflow-hidden">
                  
                  {item.basePrice && item.price < item.basePrice && (
                    <div className="absolute top-0 right-0 bg-surface-container-high text-on-primary-container font-label-sm text-label-sm px-3 py-1 rounded-bl-lg border-b border-l border-outline-variant z-10 flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">sell</span>
                      BULK DISCOUNT APPLIED
                    </div>
                  )}

                  <div className="w-full sm:w-48 h-48 sm:h-32 bg-surface-variant rounded flex-shrink-0 relative overflow-hidden border border-outline-variant mt-6 sm:mt-0">
                    <img className="object-cover w-full h-full" src={getImageUrl(item.image)} alt={item.name} />
                  </div>

                  <div className="flex-grow flex flex-col justify-between mt-4 sm:mt-0">
                    <div>
                      <div className="flex justify-between items-start gap-4">
                        <div className="flex-1">
                          <span className="bg-surface-container-high text-on-primary-fixed-variant font-label-sm text-[10px] sm:text-label-sm px-2 py-1 rounded inline-block mb-2">ITEM</span>
                          <Link to={`/product/${item.product}`}>
                            <h3 className="font-headline-md text-lg sm:text-headline-md leading-tight text-on-surface hover:text-primary transition-colors">{item.name}</h3>
                          </Link>
                        </div>
                        <button onClick={() => removeFromCartHandler(item.product)} className="text-on-surface-variant hover:text-error transition-colors flex-shrink-0">
                          <span className="material-symbols-outlined" data-icon="delete">delete</span>
                        </button>
                      </div>
                      <p className="font-body-md text-body-md text-on-surface-variant mt-1 text-sm">
                        Stock: <span className="text-[#059669] font-medium">{item.countInStock > 0 ? 'In Stock' : 'Out of Stock'}</span>
                      </p>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end mt-sm gap-4">
                      <div className="flex items-center border border-outline-variant rounded h-10 w-32">
                        <button 
                          onClick={() => {
                            if (item.qty > 1) {
                              dispatch(addToCart({ ...item, qty: item.qty - 1 }));
                            }
                          }}
                          className="w-10 h-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low transition-colors rounded-l"
                        >
                          <span className="material-symbols-outlined text-sm">remove</span>
                        </button>
                        <input 
                          type="number"
                          min="1"
                          max={item.countInStock}
                          value={item.qty || ''}
                          onChange={(e) => {
                            const val = e.target.value === '' ? '' : Number(e.target.value);
                            if (val === '' || (val > 0 && val <= item.countInStock)) {
                              dispatch(addToCart({ ...item, qty: val || 1 }));
                            }
                          }}
                          className="w-12 h-full text-center font-label-sm text-label-sm border-x border-outline-variant bg-surface-container-lowest focus:outline-none focus:bg-surface-container-high transition-colors [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        />
                        <button 
                          onClick={() => {
                            if (item.qty < item.countInStock) {
                              dispatch(addToCart({ ...item, qty: item.qty + 1 }));
                            }
                          }}
                          className="w-10 h-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low transition-colors rounded-r"
                        >
                          <span className="material-symbols-outlined text-sm">add</span>
                        </button>
                      </div>

                      <div className="text-left sm:text-right flex flex-col justify-end">
                        {item.basePrice && item.price < item.basePrice && (
                          <div className="font-label-sm text-label-sm text-on-surface-variant mb-1 line-through">
                            UNIT PRICE: ₹{item.basePrice.toLocaleString('en-IN')}
                          </div>
                        )}
                        {item.basePrice && item.price < item.basePrice ? (
                          <div className="font-label-sm text-label-sm text-primary mb-1">
                            DISC. PRICE: ₹{item.price.toLocaleString('en-IN')}
                          </div>
                        ) : (
                          <div className="font-label-sm text-label-sm text-on-surface-variant mb-1">
                            UNIT PRICE: ₹{item.price.toLocaleString('en-IN')}
                          </div>
                        )}
                        <div className="font-headline-md text-headline-md text-primary font-semibold">
                          ₹{(item.price * item.qty).toLocaleString('en-IN')}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              
              {/* Order Notes */}
              <div className="mt-sm">
                <label className="font-label-sm text-label-sm text-on-surface-variant block mb-2 uppercase" htmlFor="order-notes">
                  Delivery Instructions / PO Reference
                </label>
                <textarea 
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded p-sm text-on-surface focus:border-primary focus:ring-0 resize-none font-body-md" 
                  id="order-notes" 
                  placeholder="Enter PO number, site contact, or specific delivery instructions..." 
                  rows="3"
                  value={orderNotes}
                  onChange={(e) => handleNotesChange(e.target.value)}
                ></textarea>
                <div className="flex items-center justify-between mt-2">
                  <p className="text-xs text-on-surface-variant">
                    Instructions & PO details will be saved with this order.
                  </p>
                  <button
                    type="button"
                    onClick={handleSaveNotes}
                    className={`text-xs font-bold uppercase tracking-wider py-2 px-5 rounded transition-all flex items-center gap-1.5 shadow-sm active:scale-95 ${
                      notesSaved
                        ? 'bg-emerald-600 text-white'
                        : 'bg-[#0F172A] hover:bg-[#1E293B] text-white'
                    }`}
                  >
                    {notesSaved ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>Saved</span>
                      </>
                    ) : (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>Save / OK</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Right Column: Procurement Summary Sidebar */}
        <div className="lg:col-span-4">
          <div className="bg-[#F8FAFC] border border-outline-variant rounded-lg p-md sticky top-24">
            <h2 className="font-headline-md text-headline-md text-primary border-b border-outline-variant pb-xs mb-sm">Procurement Summary</h2>
            
            <div className="space-y-4 font-body-md text-body-md text-on-surface-variant">
              <div className="flex justify-between">
                <span>Subtotal ({totalItems} items)</span>
                <span className="text-on-surface font-medium">₹{itemsPrice.toLocaleString('en-IN')}</span>
              </div>

              {appliedCoupon && (
                <div className="flex justify-between items-center text-sm text-[#059669]">
                  <span className="flex items-center gap-1">
                    <span className="material-symbols-outlined text-[16px]">sell</span>
                    Discount ({appliedCoupon.discountCode})
                    <button onClick={handleRemoveCoupon} className="text-on-surface-variant hover:text-error ml-1 flex items-center">
                      <span className="material-symbols-outlined text-[14px]">cancel</span>
                    </button>
                  </span>
                  <span className="font-medium">-₹{discountAmount.toLocaleString('en-IN')}</span>
                </div>
              )}

              <div className="flex justify-between items-center group relative cursor-help">
                <span className="flex items-center gap-1 border-b border-dashed border-outline-variant">
                  Freight Est.
                  <span className="material-symbols-outlined text-[16px]">info</span>
                </span>
                <span className="text-on-surface font-medium">₹{freightEst.toLocaleString('en-IN')}</span>
                <div className="hidden group-hover:block absolute bottom-full left-0 mb-2 w-64 p-3 bg-inverse-surface text-inverse-on-surface text-sm rounded shadow-lg z-20">
                  Standard industrial freight rates apply.
                </div>
              </div>

              <div className="flex justify-between">
                <span>Tax (Estimated 8%)</span>
                <span className="text-on-surface font-medium">₹{taxAmount.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="border-t border-outline-variant mt-sm pt-sm mb-lg">
              <div className="flex justify-between items-end">
                <span className="font-headline-md text-headline-md text-on-surface">Total</span>
                <span className="font-headline-lg text-headline-lg text-primary tracking-tight font-bold">
                  ₹{grandTotal.toLocaleString('en-IN')}
                </span>
              </div>
              <p className="font-label-sm text-label-sm text-on-surface-variant mt-1 text-right">INR, Includes applicable duties.</p>
            </div>

            {!appliedCoupon && (
              <form onSubmit={handleApplyCoupon} className="mb-6 border-b border-outline-variant pb-6">
                <label className="font-label-sm text-label-sm text-on-surface-variant block mb-2 uppercase">Have a coupon code?</label>
                <div className="flex h-12">
                  <input 
                    type="text" 
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    placeholder="ENTER CODE" 
                    className="flex-grow bg-surface-container-lowest border border-outline-variant border-r-0 rounded-l p-3 text-on-surface focus:outline-none focus:border-primary font-label-sm uppercase tracking-wider"
                  />
                  <button 
                    type="submit" 
                    disabled={validatingCoupon || !couponCode}
                    className="bg-surface-variant text-on-surface-variant px-6 font-label-sm rounded-r hover:bg-surface-container-high transition-colors disabled:opacity-50"
                  >
                    {validatingCoupon ? '...' : 'Apply'}
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-3">
              {quoteError && (
                <div className="text-red-600 bg-red-50 border border-red-200 p-3 rounded font-label-sm text-sm text-center">
                  {quoteError}
                </div>
              )}
              <button 
                onClick={checkoutHandler}
                disabled={cartItems.length === 0}
                className="w-full bg-[#0F172A] hover:bg-[#1E293B] text-white font-label-sm text-label-sm py-4 rounded uppercase tracking-wider transition-colors flex justify-center items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span className="material-symbols-outlined">credit_card</span>
                Proceed to Checkout
              </button>
              <button 
                onClick={handleRequestQuote}
                disabled={cartItems.length === 0}
                className="w-full bg-transparent border border-[#0F172A] hover:bg-surface-container-low text-[#0F172A] font-label-sm text-label-sm py-4 rounded uppercase tracking-wider transition-colors flex justify-center items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span className="material-symbols-outlined">request_quote</span>
                Request Formal Quote
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CartPage;
