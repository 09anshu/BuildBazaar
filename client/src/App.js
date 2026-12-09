import React, { useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import socket from './utils/socket';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import axios from 'axios';
import { logout } from './store/slices/authSlice';
import { fetchServerCart, mergeServerCart } from './store/slices/cartSlice';


// Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Chatbot from './components/Chatbot';

// Pages
import HomePage from './pages/HomePage';
import ProductPage from './pages/ProductPage';
import CartPage from './pages/CartPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import ShippingPage from './pages/ShippingPage';
import PaymentPage from './pages/PaymentPage';
import PlaceOrderPage from './pages/PlaceOrderPage';
import OrderPage from './pages/OrderPage';
import DashboardPage from './pages/DashboardPage';
import ProfilePage from './pages/ProfilePage';
import MyOrdersPage from './pages/MyOrdersPage';
import AllProductsPage from './pages/AllProductsPage';
import ReviewProductPage from './pages/ReviewProductPage';
import SalesDashboard from './pages/SalesDashboard';
import SupportDashboard from './pages/SupportDashboard';
import ContactSupportPage from './pages/ContactSupportPage';
import InfoPage from './pages/InfoPage';
import DemoPaymentPage from './pages/DemoPaymentPage';
import PaymentSuccessPage from './pages/PaymentSuccessPage';


import ContactPage from './pages/ContactPage';

function App() {
  const { userInfo } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const prevUserIdRef = useRef(userInfo?._id || null);

  useEffect(() => {
    const currentUserId = userInfo?._id || null;
    if (userInfo?.token) {
      if (prevUserIdRef.current === null && currentUserId) {
        // User just logged in: merge any guest localStorage cart into Redis cart
        dispatch(mergeServerCart());
      } else {
        // Initial load while already logged in: hydrate cross-device Redis cart
        dispatch(fetchServerCart());
      }
    }
    prevUserIdRef.current = currentUserId;
  }, [userInfo, dispatch]);

  useEffect(() => {
    // Add global Axios interceptor for 401 Unauthorized
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        const isAuthError = error.response && error.response.status === 401;
        const isLoginRoute = error.config && error.config.url && error.config.url.includes('/api/users/login');
        
        if (isAuthError && !isLoginRoute) {
           // Token is invalid/expired and this wasn't a failed login attempt.
           // Cleanly log the user out and halt the promise chain to prevent
           // downstream catch blocks from spamming error toasts.
           dispatch(logout());
           return new Promise(() => {}); 
        }
        return Promise.reject(error);
      }
    );
    return () => {
      axios.interceptors.response.eject(interceptor);
    };
  }, [dispatch]);

  useEffect(() => {
    if (userInfo) {
      // connect socket and join user room
      socket.connect();
      socket.emit('joinRoom', userInfo._id);
      if (userInfo.role === 'sales') socket.emit('joinSalesRoom');
      if (userInfo.role === 'support') socket.emit('joinSupportRoom');
    } else {
      // disconnect when logged out
      try {
        socket.disconnect();
      } catch (err) { }
    }
    // cleanup on unmount
    return () => {
      try {
        socket.off('connect');
      } catch (err) { }
    };
  }, [userInfo]);
  return (
    <Router>
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/product/:id" element={<ProductPage />} />
            <Route path="/product/:id/review" element={<ReviewProductPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
            <Route path="/shipping" element={<ShippingPage />} />
            <Route path="/payment" element={<PaymentPage />} />
            <Route path="/demo-payment" element={<DemoPaymentPage />} />
            <Route path="/payment-success" element={<PaymentSuccessPage />} />
            <Route path="/placeorder" element={<PlaceOrderPage />} />
            <Route path="/order/:id" element={<OrderPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/myorders" element={<MyOrdersPage />} />
            <Route path="/sales/dashboard" element={<SalesDashboard />} />
            <Route path="/support/dashboard" element={<SupportDashboard />} />
            <Route path="/contact" element={<ContactPage />} />

            {/* Search, Category, and All Products routes */}
            <Route path="/all-products" element={<AllProductsPage />} />
            <Route path="/search/:keyword" element={<AllProductsPage />} />
            <Route path="/category/:category" element={<AllProductsPage />} />
            <Route path="/info/:slug" element={<InfoPage />} />
            <Route path="/contact-support" element={<ContactSupportPage />} />
          </Routes>
        </main>
        <Footer />
        <Chatbot />
        
      </div>
    </Router>
  );
}

export default App;
