import React, { useEffect, useState, useRef, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { listProducts } from '../store/slices/productSlice';
import { fetchOffers } from '../store/slices/offerSlice';
import ProductCard from '../components/ProductCard';
import OfferBannerCard from '../components/OfferBannerCard';
import { ShieldCheck, Package, Truck, Wrench, ArrowRight } from 'lucide-react';

const CategoryCard = ({ category }) => {
  const [imageError, setImageError] = useState(false);
  const CategoryIcon = category.icon;

  return (
    <div className="group bg-white border border-slate-200 p-5 rounded hover:shadow-xl transition-all duration-300 flex flex-col h-full">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h3 className="text-xl font-bold">{category.name}</h3>
          <p className="text-sm text-slate-500">{category.count}</p>
        </div>
        <Link 
          to={category.link} 
          className="flex items-center gap-1 text-[#C2410C] text-sm font-semibold bg-orange-50 px-3 py-1 rounded-full group-hover:bg-[#C2410C] group-hover:text-white transition-colors"
        >
          Shop now <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <Link to={category.link} className="relative aspect-[4/5] overflow-hidden rounded-sm mt-auto block">
        {!imageError ? (
          <img
            src={category.image}
            alt={category.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className={`flex h-full w-full items-center justify-center bg-gradient-to-br ${category.fallbackBg}`}>
            <CategoryIcon className="h-16 w-16 text-white/90 transform -rotate-12 group-hover:rotate-0 transition-transform duration-500" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
      </Link>
    </div>
  );
};

/**
 * Dynamic marquee that measures content width and calculates
 * the exact number of copies needed for seamless looping.
 */
const OfferMarquee = ({ offers }) => {
  const measureRef = useRef(null);
  const [setWidth, setSetWidth] = useState(0);
  const [copies, setCopies] = useState(2);

  const measure = useCallback(() => {
    if (!measureRef.current) return;
    const w = measureRef.current.scrollWidth;
    setSetWidth(w);
    const viewportW = window.innerWidth;
    // Need enough copies so total width >= 2× viewport
    const needed = Math.ceil((viewportW * 2) / Math.max(w, 1)) + 1;
    setCopies(Math.max(needed, 2));
  }, []);

  useEffect(() => {
    // Initial measure after render
    const timer = setTimeout(measure, 100);
    window.addEventListener('resize', measure);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', measure);
    };
  }, [measure, offers]);

  // Build array of copy indices
  const copyIndices = Array.from({ length: copies }, (_, i) => i);

  return (
    <div className="bg-white relative z-30 w-full border-b border-gray-200 shadow-sm overflow-hidden ticker-wrapper py-3">
      {/* Hidden measurer — measures 1 set of offers */}
      <div
        ref={measureRef}
        className="flex items-center gap-10 w-max absolute opacity-0 pointer-events-none"
        aria-hidden="true"
      >
        {offers.map((offer) => (
          <OfferBannerCard key={`measure-${offer._id}`} offer={offer} />
        ))}
      </div>

      {/* Visible animated track */}
      {setWidth > 0 && (
        <div
          className="ticker-track flex w-max items-center"
          style={{ '--set-width': `${setWidth}px` }}
        >
          {copyIndices.map((i) => (
            <div key={`set-${i}`} className="flex items-center gap-10 pr-10" style={{ minWidth: `${setWidth}px` }}>
              {offers.map((offer) => (
                <OfferBannerCard key={`${i}-${offer._id}`} offer={offer} />
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const HomePage = () => {
  const { keyword, category: catParam } = useParams();
  const dispatch = useDispatch();
  const { products, loading, error } = useSelector((state) => state.products);
  const { offers } = useSelector((state) => state.offers);

  useEffect(() => {
    dispatch(listProducts({ keyword, category: catParam }));
    dispatch(fetchOffers());
  }, [dispatch, keyword, catParam]);

  const activeOffers = offers?.filter(offer => offer.isActive) || [];

  const categories = [
    {
      name: 'Cement',
      count: '240+ items',
      image: 'https://images.unsplash.com/photo-1541976590-713941681591?q=80&w=900&auto=format&fit=crop',
      link: '/category/Cement',
      icon: ShieldCheck,
      fallbackBg: 'from-stone-500 to-stone-700',
    },
    {
      name: 'Steel',
      count: '180+ items',
      image: 'https://images.unsplash.com/photo-1516733968668-dbdce39c46ef?q=80&w=900&auto=format&fit=crop',
      link: '/category/Steel',
      icon: Package,
      fallbackBg: 'from-slate-600 to-slate-800',
    },
    {
      name: 'Tools',
      count: '420+ items',
      image: 'https://images.unsplash.com/photo-1581147036324-c17da42ef5e0?q=80&w=900&auto=format&fit=crop',
      link: '/category/Tools',
      icon: Wrench,
      fallbackBg: 'from-amber-600 to-orange-700',
    },
    {
      name: 'Machinery',
      count: '96+ items',
      image: 'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?q=80&w=900&auto=format&fit=crop',
      link: '/category/Machinery',
      icon: Truck,
      fallbackBg: 'from-blue-600 to-cyan-700',
    },
  ];

  const heroBadges = ['Fast site delivery', 'Quality certified', '24/7 support'];

  const heroFeatures = [
    {
      icon: Truck,
      title: 'Site Delivery',
      subtitle: 'Guaranteed 24H-around',
    },
    {
      icon: ShieldCheck,
      title: 'Quality Assured',
      subtitle: 'Lab certified grades',
    },
    {
      icon: Wrench,
      title: 'Quantity Rebates',
      subtitle: 'Volume based pricing',
    },
    {
      icon: Package,
      title: '24/7 Site Support',
      subtitle: 'On-call engineers',
    },
  ];

  const featuredDeals = [
    {
      name: 'UltraBond OPC Cement',
      brand: 'UltraTech',
      unit: '50 kg bag',
      price: 365,
      originalPrice: 435,
      badge: '16% off',
      image: 'https://images.unsplash.com/photo-1541976590-713941681591?q=80&w=800&auto=format&fit=crop',
      link: '/category/Cement',
    },
    {
      name: 'TMT Rebar 12 mm',
      brand: 'Tata Steel',
      unit: 'Per bundle',
      price: 17950,
      originalPrice: 20800,
      badge: '14% off',
      image: 'https://images.unsplash.com/photo-1516747773440-cf6f3d6f6c8e?q=80&w=800&auto=format&fit=crop',
      link: '/category/Steel',
    },
    {
      name: 'Site Drill Pro Kit',
      brand: 'Bosch',
      unit: '1 set',
      price: 8499,
      originalPrice: 9999,
      badge: 'In stock',
      image: 'https://images.unsplash.com/photo-1581147036324-c17da42ef5e0?q=80&w=800&auto=format&fit=crop',
      link: '/category/Tools',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-amber-50/40">
      {/* Live Promo Offers — Dynamic Marquee */}
      {activeOffers.length > 0 && (
        <OfferMarquee offers={activeOffers} />
      )}

      {/* Hero Banner */}
      <div className="relative h-[60vh] min-h-[450px] w-full overflow-hidden md:h-[75vh] xl:h-[85vh]">
        <video
          src="/hero-video.mp4"
          autoPlay
          loop
          muted
          playsInline
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-black/60" />

        <div className="absolute top-1/2 z-20 w-full -translate-y-1/2 px-6 md:px-16 lg:px-24 xl:px-32">
          <div className="max-w-3xl text-white">
            <div className="mb-6 flex flex-wrap gap-4">
              {heroBadges.map((badge) => (
                <span key={badge} className="rounded-full border border-white/30 bg-white/20 px-6 py-3 text-base font-bold backdrop-blur-md shadow-sm">
                  {badge}
                </span>
              ))}
            </div>
            <h1 className="mb-4 text-5xl font-black tracking-tight text-white sm:text-6xl">
              Build faster with materials, machinery, and site-ready support.
            </h1>
            <p className="mb-8 max-w-2xl text-lg text-slate-200 sm:text-xl">
              Premium construction materials and equipment delivered to your site with dependable service for contractors and builders.
            </p>
            <div className="flex flex-wrap gap-5">
              <Link to="/all-products" className="rounded-lg border border-[#FF6B35]/50 bg-[#FF6B35]/80 px-10 py-4 text-lg font-extrabold text-slate-950 backdrop-blur-md shadow-[0_10px_15px_-3px_rgba(255,107,53,0.2)] transition-colors hover:bg-[#FF6B35]/90">
                Shop All Materials
              </Link>
              <Link to="/category/Machinery" className="rounded-lg border border-white/30 bg-slate-800/50 px-10 py-4 text-lg font-extrabold text-white backdrop-blur-md transition-colors hover:bg-slate-800/70">
                Rent Machinery
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto -mt-0 w-full border-t border-gray-200 bg-white shadow-[0_8px_25px_rgba(0,0,0,0.08)]">
        <div className="grid grid-cols-1 divide-y divide-gray-200 md:grid-cols-4 md:divide-y-0 md:divide-x">
          {heroFeatures.map((feature) => {
            const Icon = feature.icon;

            return (
              <div key={feature.title} className="flex items-center gap-4 px-5 py-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-full border border-gray-200 bg-white text-[#2d2d2d] shadow-sm">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="leading-tight">
                  <p className="text-[11px] font-black uppercase tracking-[0.22em] text-[#2d2d2d]">
                    {feature.title}
                  </p>
                  <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-gray-500">
                    {feature.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="max-w-screen-2xl mx-auto px-4 mt-8 relative z-30">
        {/* Categories Grid */}
        <div className="mb-10 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
          {categories.map((category) => (
            <CategoryCard key={category.name} category={category} />
          ))}
        </div>

        {/* Featured Products */}
        <div className="mb-10 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-700">Featured deals</p>
              <h2 className="text-3xl font-black text-gray-900">Top offers for active project sites</h2>
            </div>
            <Link to="/category/Machinery" className="text-sm font-semibold text-blue-700 hover:underline">
              View all deals
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {featuredDeals.map((product) => (
              <article key={product.name} className="w-full bg-white border border-gray-200 rounded p-5 flex flex-col gap-4 font-inter">
                {/* Image Container */}
                <Link to={product.link} className="block">
                  <div className="w-full aspect-[4/5] bg-gray-50 rounded overflow-hidden flex items-center justify-center p-4 relative">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover rounded mix-blend-multiply"
                    />

                    {/* Badge */}
                    <div className={`absolute top-3 left-3 backdrop-blur-sm border px-2 py-1 rounded ${product.badge.includes('off') ? 'bg-red-500/90 border-red-400 text-white' : 'bg-white/80 border-gray-200 text-gray-800'}`}>
                      <span className="font-mono-jb text-[11px] font-medium tracking-[0.05em] uppercase">
                        {product.badge}
                      </span>
                    </div>
                  </div>
                </Link>

                {/* Product Details */}
                <div className="flex flex-col gap-2 pt-1">
                  {/* Brand */}
                  <span className="font-mono-jb text-[11px] font-medium tracking-[0.05em] text-gray-400 uppercase">
                    {product.brand}
                  </span>

                  {/* Title */}
                  <h3 className="font-inter text-xl font-medium text-gray-900 leading-tight">
                    {product.name}
                  </h3>

                  {/* Unit */}
                  <span className="font-inter text-sm text-gray-400">{product.unit}</span>

                  {/* Price & Action */}
                  <div className="flex items-end justify-between mt-3">
                    <div className="flex flex-col">
                      <span className="font-mono-jb text-[11px] font-medium tracking-[0.15em] text-gray-400 uppercase mb-1">Price</span>
                      <div className="flex items-end gap-2">
                        <span className="font-inter text-2xl font-semibold text-gray-900">₹{product.price.toLocaleString('en-IN')}</span>
                        <span className="font-inter text-sm text-gray-400 line-through pb-0.5">₹{product.originalPrice.toLocaleString('en-IN')}</span>
                      </div>
                    </div>

                    <Link
                      to={product.link}
                      className="group flex items-center gap-1.5 pb-1 border-b border-gray-900 text-gray-900 transition-colors hover:border-[#C2410C] hover:text-[#C2410C]"
                    >
                      <span className="font-mono-jb text-[11px] font-medium tracking-[0.05em] uppercase">See details</span>
                      <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {loading ? null : error ? null : products.length > 0 ? (
            <div className="mt-8 border-t border-gray-100 pt-6">
              <h3 className="mb-4 text-xl font-bold text-gray-900">More from the catalog</h3>
              <div className="grid grid-flow-row-dense gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 xl:gap-8 mx-auto">
                {products.slice(0, 4).map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
            </div>
          ) : null}
        </div>

        {/* Large Banner Ad */}
        <div className="w-full h-48 bg-blue-100 rounded-md mb-10 overflow-hidden flex items-center justify-between px-10">
          <div className="max-w-md">
            <h3 className="text-2xl font-bold text-blue-900 mb-2">Heavy Machinery Rental</h3>
            <p className="text-blue-800">Excavators, Cranes, and Bulldozers available for daily, weekly, and monthly rent.</p>
          </div>
          <Link to="/category/Machinery" className="bg-blue-600 text-white font-bold py-2 px-6 rounded-md hover:bg-blue-700 transition-colors">
            Learn More
          </Link>
        </div>

        {/* More Products */}
        <div className="bg-white p-6 shadow-md mb-10">
          <h2 className="text-2xl font-bold mb-6">Recommended for You</h2>
          <div className="grid grid-flow-row-dense gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 xl:gap-8 mx-auto">
            {products.slice(4, 12).map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
