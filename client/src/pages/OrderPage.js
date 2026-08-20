import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getOrderDetails, payOrder } from '../store/slices/orderSlice';
import { ArrowLeft, MessageSquare, CheckCircle2, Truck, Info, CreditCard, AlertCircle, Package, Lock, Clock, AlertTriangle, XCircle, Edit2, Save, X, FileText } from 'lucide-react';
import axios from 'axios';
import getImageUrl from '../utils/getImageUrl';

const OrderPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { order, loading, error, success: successPay } = useSelector((state) => state.orders);
  const { userInfo } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(getOrderDetails(id));
  }, [dispatch, id, successPay]);

  const payHandler = () => {
    navigate(`/demo-payment?orderId=${id}`);
  };

  const [editShipping, setEditShipping] = useState(false);
  const [shippingData, setShippingData] = useState({ address: '', city: '', postalCode: '', country: '', phone: '' });
  const [editPayment, setEditPayment] = useState(false);
  const [paymentData, setPaymentData] = useState('');

  useEffect(() => {
    if (order) {
      setShippingData({
        address: order.shippingAddress.address || '',
        city: order.shippingAddress.city || '',
        postalCode: order.shippingAddress.postalCode || '',
        country: order.shippingAddress.country || '',
        phone: order.shippingAddress.phone || '',
      });
      setPaymentData(order.paymentMethod);
    }
  }, [order]);

  const updateShippingHandler = async (e) => {
    e.preventDefault();
    try {
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
      await axios.put(`/api/orders/${id}/update-address`, shippingData, config);
      console.log('Shipping address updated');
      setEditShipping(false);
      dispatch(getOrderDetails(id));
    } catch (err) {
      console.error(err.response?.data?.message || 'Error updating address');
    }
  };

  const updatePaymentHandler = async (e) => {
    e.preventDefault();
    try {
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
      await axios.put(`/api/orders/${id}/update-payment-method`, { paymentMethod: paymentData }, config);
      console.log('Payment method updated');
      setEditPayment(false);
      dispatch(getOrderDetails(id));
    } catch (err) {
      console.error(err.response?.data?.message || 'Error updating payment method');
    }
  };

  if (!userInfo) return null;
  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1E293B]"></div></div>;
  if (error) return <div className="bg-red-100 text-red-700 p-4 m-10 rounded-md">{error}</div>;
  if (!order) return null;

  const isEnquiry = order.orderType === 'enquiry';
  const isRejected = isEnquiry && order.enquiryStatus === 'rejected';
  const isAccepted = order.enquiryStatus === 'accepted';

  // Determine the enquiry status display
  const getEnquiryStatusDisplay = () => {
    switch (order.enquiryStatus) {
      case 'pending':
        return { label: 'Pending Review', color: 'bg-gray-100 text-gray-700', icon: Clock };
      case 'quoted':
        return { label: 'Quote Sent — Awaiting Response', color: 'bg-amber-100 text-amber-800 border-amber-200', icon: AlertTriangle };
      case 'countered':
        return { label: 'Counter Offer Under Review', color: 'bg-blue-100 text-blue-800 border-blue-200', icon: MessageSquare };
      case 'accepted':
        return { label: 'Accepted — Converted to Order', color: 'bg-emerald-50 text-emerald-800 border-emerald-100', icon: CheckCircle2 };
      case 'rejected':
        return { label: 'Rejected / Cancelled', color: 'bg-rose-50 text-rose-800 border-rose-100', icon: XCircle };
      default:
        return { label: order.enquiryStatus, color: 'bg-gray-100 text-gray-700', icon: Clock };
    }
  };

  const status = getEnquiryStatusDisplay();
  const StatusIcon = status.icon;

  return (
    <div className="bg-[#F8FAFC] text-slate-900 min-h-screen font-sans">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <header className="mb-8">
          <Link to="/myorders" className="flex items-center text-sm font-medium text-slate-500 hover:text-[#1E293B] transition-colors mb-4">
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back to my orders
          </Link>
          <div className="flex flex-col md:flex-row md:items-baseline md:gap-4">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              {isEnquiry ? 'Enquiry & Order Status' : 'Order Details'}
            </h1>
            <span className="text-slate-500 font-mono text-sm">#{order._id}</span>
          </div>
        </header>

        {isRejected && (
          <div className="mb-8 p-5 bg-rose-50 rounded border border-rose-200 flex items-start gap-4">
            <XCircle className="h-6 w-6 text-rose-600 mt-0.5 flex-shrink-0" />
            <div>
              <h3 className="font-bold text-rose-800 text-lg">This enquiry has been rejected</h3>
              <p className="text-sm text-rose-600 mt-1">
                The sales team was unable to proceed with this enquiry.
                {order.negotiationNotes && (
                  <span className="block mt-1"><strong>Notes from Sales:</strong> "{order.negotiationNotes}"</span>
                )}
              </p>
              <p className="text-xs text-rose-500 mt-3">You can submit a new enquiry from the product page if you'd like to try again.</p>
              <div className="mt-4">
                <Link
                  to="/"
                  className="inline-block bg-[#1E293B] text-white font-bold py-2 px-4 rounded hover:bg-slate-700 transition-colors shadow-sm text-sm"
                >
                  Browse Products
                </Link>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            
            {(isEnquiry || isAccepted) && (
              <section className="bg-white border border-slate-200 shadow-sm p-6 rounded">
                <div className="flex items-center gap-3 mb-4">
                  <MessageSquare className="h-5 w-5 text-[#1E293B]" />
                  <h2 className="text-lg font-semibold uppercase tracking-wider text-slate-700">Enquiry Status</h2>
                </div>
                <div className={`${status.color} border rounded p-4 flex items-center gap-3`}>
                  <StatusIcon className="h-5 w-5" />
                  <span className="font-medium">{status.label}</span>
                </div>
                {order.totalPrice > 0 && (
                  <div className="mt-4 pt-4 border-t border-slate-100">
                    <p className="text-sm text-slate-500 uppercase font-bold tracking-tight">Quoted Price</p>
                    <p className="text-2xl font-bold text-slate-900">₹{order.totalPrice.toLocaleString('en-IN')}</p>
                  </div>
                )}
                {order.counterPrice > 0 && (
                  <div className="mt-4 pt-4 border-t border-slate-100">
                    <p className="text-sm text-slate-500 uppercase font-bold tracking-tight">Counter Price</p>
                    <p className="text-2xl font-bold text-blue-700">₹{order.counterPrice.toLocaleString('en-IN')}</p>
                  </div>
                )}
                {(order.negotiationNotes || order.customNotes) && (
                  <div className="mt-4 pt-4 border-t border-slate-100 space-y-3 text-sm text-slate-600">
                    {order.negotiationNotes && (
                      <div><strong className="text-slate-800">Sales Notes:</strong> {order.negotiationNotes}</div>
                    )}
                    {order.customNotes && (
                      <div><strong className="text-slate-800">Your Notes:</strong> {order.customNotes}</div>
                    )}
                  </div>
                )}
              </section>
            )}

            <section className="bg-white border border-slate-200 shadow-sm p-6 rounded">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <Truck className="h-5 w-5 text-[#1E293B]" />
                  <h2 className="text-lg font-semibold uppercase tracking-wider text-slate-700">Shipping</h2>
                </div>
                {!order.isDelivered && !isRejected && userInfo._id === order.user._id && !editShipping && (
                  <button onClick={() => setEditShipping(true)} className="text-[#1E293B] hover:text-blue-600 flex items-center text-sm font-bold gap-1">
                    <Edit2 className="h-4 w-4" /> Edit
                  </button>
                )}
              </div>
              
              {editShipping ? (
                <form onSubmit={updateShippingHandler} className="mb-6 space-y-4">
                  <div><label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Address</label><input type="text" required value={shippingData.address} onChange={(e) => setShippingData({...shippingData, address: e.target.value})} className="w-full p-2 border rounded focus:outline-none focus:border-[#1E293B]" /></div>
                  <div className="grid grid-cols-2 gap-4">
                    <div><label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">City</label><input type="text" required value={shippingData.city} onChange={(e) => setShippingData({...shippingData, city: e.target.value})} className="w-full p-2 border rounded focus:outline-none focus:border-[#1E293B]" /></div>
                    <div><label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Postal Code</label><input type="text" required value={shippingData.postalCode} onChange={(e) => setShippingData({...shippingData, postalCode: e.target.value})} className="w-full p-2 border rounded focus:outline-none focus:border-[#1E293B]" /></div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div><label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Country</label><input type="text" required value={shippingData.country} onChange={(e) => setShippingData({...shippingData, country: e.target.value})} className="w-full p-2 border rounded focus:outline-none focus:border-[#1E293B]" /></div>
                    <div><label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Phone</label><input type="text" required value={shippingData.phone} onChange={(e) => setShippingData({...shippingData, phone: e.target.value})} className="w-full p-2 border rounded focus:outline-none focus:border-[#1E293B]" /></div>
                  </div>
                  <div className="flex gap-2">
                    <button type="submit" className="bg-[#1E293B] text-white px-4 py-2 rounded text-sm font-bold flex items-center gap-1"><Save className="h-4 w-4" /> Save</button>
                    <button type="button" onClick={() => setEditShipping(false)} className="bg-gray-200 text-slate-700 px-4 py-2 rounded text-sm font-bold flex items-center gap-1"><X className="h-4 w-4" /> Cancel</button>
                  </div>
                </form>
              ) : (
                <div className="grid md:grid-cols-2 gap-8 mb-6">
                  <div>
                    <div className="mb-4">
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Customer Name</label>
                      <p className="text-slate-900 font-medium">{order.user.name}</p>
                    </div>
                    <div className="mb-4">
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Email Address</label>
                      <p className="text-slate-900 font-medium">{order.user.email}</p>
                    </div>
                    {order.shippingAddress.phone && (
                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Phone Number</label>
                        <p className="text-slate-900 font-medium">{order.shippingAddress.phone}</p>
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Site Address</label>
                    <p className="text-slate-900 leading-relaxed">
                      {order.shippingAddress.address},<br />
                      {order.shippingAddress.city}, {order.shippingAddress.postalCode}<br />
                      {order.shippingAddress.country}
                    </p>
                  </div>
                </div>
              )}
              
              {order.customNotes && (
                <div className="mb-6 pt-4 border-t border-slate-100">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                    <FileText className="h-4 w-4 text-[#1E293B]" />
                    Delivery Instructions / PO Reference
                  </label>
                  <div className="bg-slate-50 border border-slate-200 rounded p-3.5 text-sm text-slate-800 font-mono whitespace-pre-wrap">
                    {order.customNotes}
                  </div>
                </div>
              )}
              
              <div className={`border rounded p-3 flex items-center gap-2 ${
                isRejected
                  ? 'bg-rose-50 border-rose-100 text-rose-700'
                  : order.isDelivered
                    ? 'bg-emerald-50 border-emerald-100 text-emerald-700'
                    : 'bg-amber-50 border-amber-100 text-amber-700'
              }`}>
                {isRejected ? <XCircle className="h-4 w-4" /> : order.isDelivered ? <CheckCircle2 className="h-4 w-4" /> : <Info className="h-4 w-4" />}
                <span className="text-sm font-semibold uppercase tracking-wide">
                  Delivery Status: {isRejected ? 'Rejected — No delivery' : order.isDelivered ? `Delivered on ${new Date(order.deliveredAt).toLocaleDateString()}` : 'Not Delivered'}
                </span>
              </div>
            </section>

            <section className="bg-white border border-slate-200 shadow-sm p-6 rounded">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <CreditCard className="h-5 w-5 text-[#1E293B]" />
                  <h2 className="text-lg font-semibold uppercase tracking-wider text-slate-700">Payment Method</h2>
                </div>
                {!order.isPaid && !isRejected && userInfo._id === order.user._id && !editPayment && (
                  <button onClick={() => setEditPayment(true)} className="text-[#1E293B] hover:text-blue-600 flex items-center text-sm font-bold gap-1">
                    <Edit2 className="h-4 w-4" /> Edit
                  </button>
                )}
              </div>
              
              {editPayment ? (
                <form onSubmit={updatePaymentHandler} className="mb-4">
                  <div className="flex flex-col md:flex-row gap-4 items-end">
                    <div className="flex-grow w-full">
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Select Method</label>
                      <select value={paymentData} onChange={(e) => setPaymentData(e.target.value)} className="w-full p-2 border rounded focus:outline-none focus:border-[#1E293B]">
                        <option value="Quote Based Payment">Quote Based Payment</option>
                        <option value="PayPal">PayPal</option>
                        <option value="Credit/Debit Card">Credit/Debit Card</option>
                        <option value="UPI">UPI</option>
                        <option value="Pay Later">Pay Later</option>
                      </select>
                    </div>
                    <div className="flex gap-2">
                      <button type="submit" className="bg-[#1E293B] text-white px-4 py-2 rounded text-sm font-bold"><Save className="h-4 w-4" /></button>
                      <button type="button" onClick={() => setEditPayment(false)} className="bg-gray-200 text-slate-700 px-4 py-2 rounded text-sm font-bold"><X className="h-4 w-4" /></button>
                    </div>
                  </div>
                </form>
              ) : (
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Selected Method</label>
                    <p className="text-slate-900 font-medium">{order.paymentMethod}</p>
                  </div>
                  <div className={`border rounded p-3 px-6 flex items-center gap-2 ${
                  isRejected
                    ? 'bg-rose-50 border-rose-100 text-rose-700'
                    : order.isPaid
                      ? 'bg-emerald-50 border-emerald-100 text-emerald-700'
                      : 'bg-rose-50 border-rose-100 text-rose-700'
                }`}>
                  {isRejected ? <XCircle className="h-4 w-4" /> : order.isPaid ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
                  <span className="text-sm font-semibold uppercase tracking-wide">
                    Payment Status: {isRejected ? 'Rejected' : order.isPaid ? `Paid on ${new Date(order.paidAt).toLocaleDateString()}` : 'Not Paid'}
                  </span>
                </div>
              </div>
              )}
            </section>

            <section className="bg-white border border-slate-200 shadow-sm overflow-hidden rounded">
              <div className="p-6 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <Package className="h-5 w-5 text-[#1E293B]" />
                  <h2 className="text-lg font-semibold uppercase tracking-wider text-slate-700">Order Items</h2>
                </div>
              </div>
              <div className="divide-y divide-slate-100">
                {order.orderItems.map((item, index) => (
                  <div key={index} className="p-6 flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="w-20 h-24 bg-slate-100 border border-slate-200 flex-shrink-0 overflow-hidden rounded">
                      <img 
                        alt={item.name} 
                        className={`w-full h-full object-cover ${isRejected ? 'opacity-50 grayscale' : 'grayscale contrast-125'}`} 
                        src={getImageUrl(item.image)} 
                      />
                    </div>
                    <div className="flex-grow">
                      <Link to={`/product/${item.product}`}>
                        <h3 className="font-bold text-slate-900 uppercase tracking-tight hover:text-[#1E293B] hover:underline">
                          {item.name}
                        </h3>
                      </Link>
                    </div>
                    <div className="text-left sm:text-right">
                      <p className="text-sm font-medium text-slate-500">
                        {item.qty} x ₹{item.price.toLocaleString('en-IN')}
                      </p>
                      <p className="text-xl font-bold text-[#1E293B]">
                        ₹{(item.qty * item.price).toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <aside className="space-y-6 self-start">
            <div className="bg-white border-2 border-slate-200 shadow-lg p-6 sticky top-8 rounded">
              <h2 className="text-xl font-black uppercase tracking-tighter text-slate-900 mb-6 border-b-4 border-[#1E293B] pb-2 inline-block">
                Order Summary
              </h2>
              <div className="space-y-4 mb-8">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500 font-medium">Subtotal (Items)</span>
                  <span className="text-slate-900 font-bold">₹{order.itemsPrice.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500 font-medium">Shipping & Freight</span>
                  <span className={`font-bold uppercase text-xs tracking-widest ${order.shippingPrice === 0 ? 'text-emerald-600' : 'text-slate-900'}`}>
                    {order.shippingPrice === 0 ? 'Free' : `₹${order.shippingPrice.toLocaleString('en-IN')}`}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500 font-medium">Tax / GST</span>
                  <span className="text-slate-900 font-bold">₹{order.taxPrice.toLocaleString('en-IN')}</span>
                </div>
                <div className="pt-4 border-t border-slate-200 flex justify-between items-end">
                  <span className="text-xl font-black uppercase tracking-tighter text-slate-900">Total</span>
                  <span className="text-3xl font-black text-rose-600">₹{order.totalPrice.toLocaleString('en-IN')}</span>
                </div>
              </div>
              
              {!order.isPaid && !isRejected && !isEnquiry && userInfo._id === order.user._id && (
                <>
                  <button 
                    onClick={payHandler}
                    className="w-full bg-[#1E293B] hover:bg-slate-700 text-white font-bold py-4 uppercase tracking-widest flex items-center justify-center gap-2 transition-all transform active:scale-[0.98] rounded"
                  >
                    <Lock className="h-5 w-5" />
                    Pay Now (Secure)
                  </button>
                  <p className="text-[10px] text-center text-slate-400 uppercase font-bold tracking-widest mt-6">
                    Industrial Precision Payment Gateway
                  </p>
                </>
              )}

              {isEnquiry && !isRejected && (
                <div className="text-center mt-4">
                  <p className="text-xs text-slate-500">
                    {order.enquiryStatus === 'pending'
                      ? 'Waiting for sales team to provide a quote.'
                      : order.enquiryStatus === 'quoted'
                        ? 'Review the quote and accept or propose a counter from My Orders.'
                        : order.enquiryStatus === 'countered'
                          ? 'Your counter offer is under review by the sales team.'
                          : ''}
                  </p>
                </div>
              )}
            </div>

            <div className="bg-slate-100 border border-slate-200 p-4 rounded">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Need Help?</p>
              <p className="text-sm text-slate-600 mb-3">Contact your industrial sales representative for order modifications.</p>
              <a className="text-[#1E293B] font-bold text-sm flex items-center gap-1 hover:underline" href="tel:+1234567890">
                📞 +91 800-SUPPLY
              </a>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default OrderPage;
