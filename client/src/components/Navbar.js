import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Search,
  ShoppingCart,
  User,
  Menu,
  LogOut,
  LayoutDashboard,
  ChevronDown,
  MapPin,
  Factory,
  Box,
  Wrench,
  Tractor,
  ShieldCheck,
  Zap,
  Droplets,
  Paintbrush,
} from 'lucide-react';
import { logout } from '../store/slices/authSlice';
import { saveShippingAddress } from '../store/slices/cartSlice';
import NotificationDropdown from './NotificationDropdown';
import AddToCartToast from './AddToCartToast';
import socket from '../utils/socket';
import { toast } from 'react-toastify';

const Navbar = () => {
  const [keyword, setKeyword] = useState('');
  const [isLocationOpen, setIsLocationOpen] = useState(false);
  const [locationMode, setLocationMode] = useState('address');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('India');
  const [gpsInfo, setGpsInfo] = useState(null);
  const [locationStatus, setLocationStatus] = useState('');
  const locationPanelRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const { userInfo } = useSelector((state) => state.auth);
  const { cartItems, shippingAddress } = useSelector((state) => state.cart);
  const cartCount = cartItems.reduce((acc, item) => acc + item.qty, 0);

  const [bumpCart, setBumpCart] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const prevCartCount = useRef(cartCount);
  const hideTimerRef = useRef(null);

  useEffect(() => {
    if (cartCount > prevCartCount.current) {
      if (location.pathname !== '/cart') {
        setBumpCart(true);
        setShowToast(true);
        
        setTimeout(() => setBumpCart(false), 200);

        if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
        hideTimerRef.current = setTimeout(() => {
          setShowToast(false);
        }, 1800);
      }
    }
    prevCartCount.current = cartCount;
  }, [cartCount, location.pathname]);


  useEffect(() => {
    setAddress(shippingAddress?.address || '');
    setCity(shippingAddress?.city || '');
    setPostalCode(shippingAddress?.postalCode || '');
    setCountry(shippingAddress?.country || 'India');
    if (shippingAddress?.latitude && shippingAddress?.longitude) {
      setGpsInfo({ latitude: shippingAddress.latitude, longitude: shippingAddress.longitude });
      setLocationMode('gps');
    }
  }, [shippingAddress]);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (locationPanelRef.current && !locationPanelRef.current.contains(event.target)) {
        setIsLocationOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);



  const categoryTabs = [
    { label: 'Cement', to: '/category/Cement', icon: Factory },
    { label: 'Steel', to: '/category/Steel', icon: Box },
    { label: 'Tools', to: '/category/Tools', icon: Wrench },
    { label: 'Machinery', to: '/category/Machinery', icon: Tractor },
    { label: 'Safety', to: '/category/Safety', icon: ShieldCheck },
    { label: 'Electrical', to: '/category/Electrical', icon: Zap },
    { label: 'Plumbing', to: '/category/Plumbing', icon: Droplets },
    { label: 'Paint', to: '/category/Paint', icon: Paintbrush },
  ];

  const submitHandler = (e) => {
    e.preventDefault();
    if (keyword.trim()) {
      navigate(`/search/${keyword}`);
    } else {
      navigate('/');
    }
  };

  const logoutHandler = () => {
    dispatch(logout());
    navigate('/login');
  };

  const openLocationPanel = () => {
    setIsLocationOpen((prev) => !prev);
    setLocationStatus('');
  };

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationStatus('GPS location is not supported in this browser.');
      return;
    }

    setLocationStatus('Getting your current site location...');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const latitude = Number(position.coords.latitude.toFixed(5));
        const longitude = Number(position.coords.longitude.toFixed(5));

        setGpsInfo({ latitude, longitude });
        setLocationMode('gps');
        setAddress(`GPS site location (${latitude}, ${longitude})`);
        setCity('Current site');
        setPostalCode('');
        setCountry('GPS');
        setLocationStatus('GPS location captured. Review and save to use it at checkout.');
      },
      () => {
        setLocationStatus('Unable to access your GPS location. Please allow location access and try again.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const saveLocation = () => {
    const payload = {
      address: address.trim(),
      city: city.trim(),
      postalCode: postalCode.trim(),
      country: country.trim(),
      source: locationMode,
      ...(gpsInfo ? { latitude: gpsInfo.latitude, longitude: gpsInfo.longitude } : {}),
    };

    dispatch(saveShippingAddress(payload));
    setLocationStatus('Site location saved for checkout.');
    setIsLocationOpen(false);
  };

  const displayLocationLine = shippingAddress?.address || shippingAddress?.city || 'Site location';
  const locationDetailLine = shippingAddress?.latitude && shippingAddress?.longitude
    ? `GPS ${shippingAddress.latitude}, ${shippingAddress.longitude}`
    : shippingAddress?.city || shippingAddress?.country || 'Set address or use GPS';

  return (
    <header className="sticky top-0 z-50 text-white">
      <AddToCartToast show={showToast} count={cartCount} />
      {/* Top Nav */}
      <div className="flex items-center gap-3 bg-[#000000] px-4 py-1 shadow-[0_4px_20px_-2px_rgba(255,255,255,0.1)]">
        <div className="flex flex-grow items-center gap-6 sm:flex-initial sm:gap-10">
          <Link to="/" className="flex items-center">
            <img src="/buildbazaarlogo.png" alt="BuildBazaar Logo" className="h-20 w-auto -my-4 object-contain" />
          </Link>

          <div className="relative hidden md:block" ref={locationPanelRef}>
            <button
              type="button"
              onClick={openLocationPanel}
              className="flex min-h-14 items-center gap-3 rounded-sm border border-white/10 bg-[#111111] px-5 py-1 text-left text-sm text-white/90 transition-colors hover:border-[#ffffff]/50 hover:bg-[#444]"
            >
              <MapPin className="h-6 w-6 shrink-0 text-[#ffffff]" />
              <span className="leading-tight">
                <span className="block text-xs uppercase tracking-[0.12em] text-white/55">Deliver to</span>
                <span className="block max-w-[10rem] truncate text-base font-semibold text-white">{displayLocationLine}</span>
              </span>
              <ChevronDown className="h-5 w-5 text-white/65" />
            </button>

            {isLocationOpen ? (
              <div className="absolute left-0 top-full z-50 mt-3 w-[26rem] rounded-2xl border border-white/10 bg-[#000000] p-4 shadow-2xl shadow-black/40">
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-white">Deliver to site location</p>
                    <p className="text-xs text-white/55">Save an address or capture the current GPS site location.</p>
                  </div>
                  <button type="button" onClick={() => setIsLocationOpen(false)} className="text-white/50 hover:text-white">
                    <ChevronDown className="h-5 w-5 rotate-180" />
                  </button>
                </div>

                <div className="mb-4 flex rounded-full bg-white/5 p-1 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setLocationMode('address')}
                    className={`flex-1 rounded-full px-3 py-2 transition-colors ${locationMode === 'address' ? 'bg-[#ffffff] text-slate-950' : 'text-white/75 hover:text-white'}`}
                  >
                    Address
                  </button>
                  <button
                    type="button"
                    onClick={() => setLocationMode('gps')}
                    className={`flex-1 rounded-full px-3 py-2 transition-colors ${locationMode === 'gps' ? 'bg-[#ffffff] text-slate-950' : 'text-white/75 hover:text-white'}`}
                  >
                    GPS
                  </button>
                </div>

                {locationMode === 'address' ? (
                  <div className="grid gap-3">
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Site address"
                      className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/35 focus:border-[#ffffff]/60 focus:outline-none"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="City"
                        className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/35 focus:border-[#ffffff]/60 focus:outline-none"
                      />
                      <input
                        type="text"
                        value={postalCode}
                        onChange={(e) => setPostalCode(e.target.value)}
                        placeholder="Postal code"
                        className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/35 focus:border-[#ffffff]/60 focus:outline-none"
                      />
                    </div>
                    <input
                      type="text"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      placeholder="Country"
                      className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/35 focus:border-[#ffffff]/60 focus:outline-none"
                    />
                  </div>
                ) : (
                  <div className="grid gap-3">
                    <button
                      type="button"
                      onClick={useCurrentLocation}
                      className="rounded-xl border border-[#ffffff]/40 bg-[#ffffff] px-4 py-3 text-sm font-bold text-slate-950 transition-colors hover:bg-gray-200"
                    >
                      Use my GPS location
                    </button>
                    <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-white/70">
                      {gpsInfo ? (
                        <span>
                          Captured: {gpsInfo.latitude}, {gpsInfo.longitude}
                        </span>
                      ) : (
                        <span>We will use your device location to tag the site and improve delivery accuracy.</span>
                      )}
                    </div>
                  </div>
                )}

                <div className="mt-4 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/65">
                  {locationDetailLine}
                </div>

                {locationStatus ? (
                  <p className="mt-3 text-xs text-amber-300">{locationStatus}</p>
                ) : null}

                <div className="mt-4 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={saveLocation}
                    className="flex-1 rounded-full bg-[#ffffff] px-4 py-2 text-sm font-bold text-slate-950 transition-colors hover:bg-gray-200"
                  >
                    Save site location
                  </button>
                  <button
                    type="button"
                    onClick={useCurrentLocation}
                    className="rounded-full border border-white/10 px-4 py-2 text-sm font-semibold text-white transition-colors hover:border-[#ffffff]/50 hover:bg-white/5"
                  >
                    GPS
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {/* Search */}
        <form
          onSubmit={submitHandler}
          className="hidden h-12 max-w-3xl w-full mx-auto cursor-pointer items-stretch overflow-hidden rounded-sm border border-white/10 bg-white shadow-[0_4px_18px_rgba(0,0,0,0.08)] sm:flex"
        >
          <input
            type="text"
            className="h-full flex-grow bg-white px-5 text-base text-slate-900 placeholder:text-slate-500 focus:outline-none"
            placeholder="Search for materials, machinery, tools..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
          <button type="submit" className="flex h-full items-center justify-center bg-[#111111] px-6 text-white transition-colors hover:bg-[#444]">
            <Search className="h-6 w-6" />
          </button>
        </form>

        {/* Right Nav */}
        <div className="mx-5 flex items-center whitespace-nowrap text-sm text-white space-x-6 md:space-x-10">
          {userInfo ? (
            <div className="relative group cursor-pointer link">
              <p className="font-extrabold md:text-xl flex items-center tracking-wide">
                Hello, {userInfo.name}
                <User className="h-6 w-6 ml-2" />
              </p>
              <div className="absolute top-full right-0 z-50 hidden w-48 group-hover:block pt-2">
                <div className="rounded-md bg-white py-2 text-black shadow-lg">
                  <Link to="/profile" className="flex items-center px-4 py-2 hover:bg-gray-100">
                    <User className="h-4 w-4 mr-2" />
                    My Profile
                  </Link>
                  <Link to="/myorders" className="flex items-center px-4 py-2 hover:bg-gray-100">
                    <Box className="h-4 w-4 mr-2" />
                    My Orders
                  </Link>
                  {(userInfo.role === 'admin' || userInfo.role === 'seller') && (
                    <Link to="/dashboard" className="flex items-center px-4 py-2 hover:bg-gray-100">
                      <LayoutDashboard className="h-4 w-4 mr-2" />
                      Admin Dashboard
                    </Link>
                  )}
                  {(userInfo.role === 'admin' || userInfo.role === 'sales') && (
                    <Link to="/sales/dashboard" className="flex items-center px-4 py-2 hover:bg-gray-100 text-[#f5a623]">
                      <LayoutDashboard className="h-4 w-4 mr-2" />
                      Sales Tools
                    </Link>
                  )}
                  {(userInfo.role === 'admin' || userInfo.role === 'support') && (
                    <Link to="/support/dashboard" className="flex items-center px-4 py-2 hover:bg-gray-100 text-blue-500">
                      <LayoutDashboard className="h-4 w-4 mr-2" />
                      Support Tools
                    </Link>
                  )}
                  {userInfo.role === 'customer' && (
                    <Link to="/contact-support" className="flex items-center px-4 py-2 hover:bg-gray-100 text-blue-500">
                      <LayoutDashboard className="h-4 w-4 mr-2" />
                      Contact Support
                    </Link>
                  )}
                  <button
                    onClick={logoutHandler}
                    className="flex w-full items-center px-4 py-2 text-left text-red-600 hover:bg-gray-100"
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    Sign Out
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <Link to="/login" className="inline-flex min-h-10 items-center rounded-sm border border-white/30 bg-[#000000] px-4 py-2 text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)] transition-colors hover:border-[#ffffff]/70 hover:bg-[#363636]">
              <p className="ml-2 text-sm font-black uppercase tracking-[0.16em] text-white">Account</p>
            </Link>
          )}

          <NotificationDropdown />

          <Link
            to="/cart"
            className="relative flex items-center gap-3 bg-[#111111] px-6 py-1 rounded-sm hover:bg-[#222222] transition-colors"
          >
            <ShoppingCart className="h-6 w-6 text-white" />
            <span className="hidden md:inline font-extrabold text-white text-lg tracking-wide">CART</span>
            <span className={`absolute -top-3 -right-3 bg-[#f5a623] text-black text-xs font-bold min-w-[28px] h-[28px] px-1 flex items-center justify-center rounded-full shadow-sm transition-transform duration-150 ${bumpCart ? 'scale-[1.35]' : 'scale-100'}`}>
              {cartCount}
            </span>
          </Link>
        </div>
      </div>

      {/* Bottom Nav */}
      <div className="flex items-center gap-2 overflow-x-auto border-t border-white/30 bg-[#000000] px-4 py-2 text-base text-white">
        <Link to="/all-products" className="link flex items-center font-bold text-white/90">
          <Menu className="h-6 w-6 mr-1" />
          All
        </Link>
        {categoryTabs.map((category) => {
          const Icon = category.icon;
          const isActive = location.pathname === category.to;

          return (
            <Link
              key={category.label}
              to={category.to}
              className={`relative inline-flex items-center gap-2 rounded-full px-3 py-2 font-semibold transition-all duration-200 whitespace-nowrap ${isActive
                ? 'bg-[#ffffff] text-slate-950 shadow-md shadow-[#ffffff]/25'
                : 'text-white/70 hover:bg-white/10 hover:text-white'
                }`}
            >
              <Icon className="h-4 w-4" />
              <span>{category.label}</span>
            </Link>
          );
        })}
      </div>

    </header>
  );
};

export default Navbar;
