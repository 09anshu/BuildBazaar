import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { listProductDetails } from '../store/slices/productSlice';
import { addToCart } from '../store/slices/cartSlice';
import { fetchProductOffers } from '../store/slices/offerSlice';
import { 
  ChevronRight, 
  MapPin, 
  Settings,
  Shield,
  Zap,
  Weight,
  Star,
  CheckCircle,
  Minus,
  Plus,
  ShoppingCart,
  User,
  XCircle
} from 'lucide-react';
import getImageUrl from '../utils/getImageUrl';

const ProductPage = () => {
  const [qty, setQty] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { product, loading, error } = useSelector((state) => state.products);
  const { userInfo } = useSelector((state) => state.auth);
  const { productOffers } = useSelector((state) => state.offers);

  // Enquiry Modal State
  const [showEnquiry, setShowEnquiry] = useState(false);
  const [enquiryQty, setEnquiryQty] = useState('');
  const [enquiryNotes, setEnquiryNotes] = useState('');
  const [enquiryLoading, setEnquiryLoading] = useState(false);

  useEffect(() => {
    dispatch(listProductDetails(id));
    dispatch(fetchProductOffers(id));
  }, [dispatch, id]);

  const addToCartHandler = () => {
    dispatch(addToCart({
      product: product._id,
      name: product.name,
      image: product.image,
      price: product.price,
      basePrice: product.price,
      wholesaleTiers: product.wholesaleTiers,
      countInStock: product.countInStock,
      qty,
    }));
    console.log('Item added to cart!');
    navigate('/cart');
  };

  const submitEnquiryHandler = async (e) => {
    e.preventDefault();
    if (!userInfo) {
      console.error('Please login to request a quote');
      navigate('/login');
      return;
    }
    
    try {
      setEnquiryLoading(true);
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
      const orderItems = [{
        name: product.name,
        qty: Number(enquiryQty),
        image: product.image,
        price: product.price,
        product: product._id
      }];
      
      await axios.post('/api/orders/enquiry', {
        orderItems,
        customNotes: enquiryNotes
      }, config);
      
      setShowEnquiry(false);
      setEnquiryQty('');
      setEnquiryNotes('');
    } catch (err) {
      console.error(err.response?.data?.message || err.message);
    } finally {
      setEnquiryLoading(false);
    }
  };

  const handleQtyChange = (type) => {
    if (type === 'inc' && qty < product.countInStock) {
      setQty(qty + 1);
    } else if (type === 'dec' && qty > 1) {
      setQty(qty - 1);
    }
  };

  const getSecondaryImages = () => {
    if (!product || !product.image) return [];
    const mainImg = getImageUrl(product.image);
    return [
      mainImg,
      mainImg, // Just duplicating for demo
      mainImg,
      mainImg,
    ];
  };

  const images = getSecondaryImages();

  // Dummy highlights based on the design
  const highlights = [
    { icon: <Shield className="h-6 w-6 text-gray-700" />, text: "High Durability & Long Life" },
    { icon: <Zap className="h-6 w-6 text-gray-700" />, text: "Fuel Efficient Engine" },
    { icon: <Weight className="h-6 w-6 text-gray-700" />, text: "Operating Weight: 21,000 kg" },
    { icon: <Settings className="h-6 w-6 text-gray-700" />, text: "Smooth Hydraulic System" }
  ];

  // Dummy specifications
  const specs = [
    { label: "Engine Power", value: "160 HP" },
    { label: "Bucket Capacity", value: "1.2 m³" },
    { label: "Max Digging Depth", value: "6.5 m" },
    { label: "Warranty", value: "2 Years" },
  ];

  // Estimated Delivery date (e.g., 5 days from now)
  const deliveryDate = new Date();
  deliveryDate.setDate(deliveryDate.getDate() + 5);
  const formattedDeliveryDate = deliveryDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  // Compute active price based on qty
  const getActivePrice = () => {
    if (!product) return 0;
    let activePrice = product.price;
    if (product.wholesaleTiers && product.wholesaleTiers.length > 0) {
      const sortedTiers = [...product.wholesaleTiers].sort((a, b) => b.minQuantity - a.minQuantity);
      for (let tier of sortedTiers) {
        if (qty >= tier.minQuantity) {
          activePrice = tier.price;
          break;
        }
      }
    }
    return activePrice;
  };

  return (
    <div className="bg-gray-50 min-h-screen font-inter">
      <div className="max-w-[1280px] mx-auto px-4 md:px-16 py-12">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
          </div>
        ) : error ? (
          <div className="bg-red-50 text-red-700 border border-red-200 p-4 rounded text-sm font-inter">{error}</div>
        ) : !product ? null : (
          <>
            {/* Breadcrumbs */}
            <div className="mb-6 flex items-center gap-2 font-mono-jb text-[11px] tracking-[0.05em] text-gray-400">
              <Link to="/" className="hover:text-gray-900 transition-colors">Catalog</Link>
              <ChevronRight className="h-3 w-3" />
              {product.category && (
                <>
                  <Link to={`/category/${product.category}`} className="hover:text-gray-900 transition-colors">{product.category}</Link>
                  <ChevronRight className="h-3 w-3" />
                </>
              )}
              <span className="text-gray-700">{product.name}</span>
            </div>

            {/* Main Grid: 7 + 5 columns */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">

              {/* Left Column: Image Gallery (7 cols) */}
              <div className="col-span-1 md:col-span-7 flex flex-col gap-4">
                {/* Main Image */}
                <div className="w-full aspect-[4/3] bg-white border border-gray-200 rounded overflow-hidden flex items-center justify-center">
                  <img 
                    src={images[activeImageIndex]} 
                    alt={product.name} 
                    className="w-full h-full object-cover"
                  />
                </div>
                
                {/* Thumbnails */}
                <div className="flex gap-4 h-24">
                  {images.map((img, idx) => (
                    <button 
                      key={idx}
                      onClick={() => setActiveImageIndex(idx)}
                      className={`flex-1 rounded overflow-hidden border-2 ${activeImageIndex === idx ? 'border-gray-900' : 'border-gray-200 opacity-60'}`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Right Column: Purchase Actions (5 cols) */}
              <div className="col-span-1 md:col-span-5 flex flex-col gap-8">
                
                {/* Header: Rating + Title + Price + Stock */}
                <div className="flex flex-col gap-4">
                  {/* Star Rating */}
                  <div className="flex items-center gap-2">
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`h-4 w-4 ${
                            star <= Math.floor(product.rating) 
                              ? 'fill-amber-400 text-amber-400' 
                              : star <= product.rating 
                                ? 'fill-amber-400/50 text-amber-400' 
                                : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="font-mono-jb text-[11px] tracking-[0.05em] text-gray-500">
                      ({product.numReviews || product.reviews?.length || 0} Reviews)
                    </span>
                  </div>

                  {/* Product Title */}
                  <h1 className="font-inter text-[28px] md:text-[32px] font-semibold text-gray-900 leading-tight">
                    {product.name}
                  </h1>

                  {/* Price */}
                  <div className="flex flex-col gap-1">
                    <div className="flex items-end gap-3">
                      <span className="font-inter text-5xl font-semibold text-gray-900">
                        ₹{getActivePrice()?.toLocaleString('en-IN')}
                      </span>
                      {getActivePrice() < product.price && (
                        <span className="font-mono-jb text-[11px] tracking-[0.05em] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-1 rounded mb-2">
                          BULK DISCOUNT ACTIVE
                        </span>
                      )}
                    </div>
                    <span className="font-inter text-sm text-gray-400">Includes GST</span>
                  </div>

                  {/* Stock Badge */}
                  {product.countInStock > 0 ? (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded w-fit">
                      <CheckCircle className="h-4 w-4" />
                      <span className="font-mono-jb text-[11px] tracking-[0.05em] font-medium">In Stock</span>
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-50 text-red-600 border border-red-200 rounded w-fit">
                      <XCircle className="h-4 w-4" />
                      <span className="font-mono-jb text-[11px] tracking-[0.05em] font-medium">Out of Stock</span>
                    </div>
                  )}
                </div>

                {/* Active Offers */}
                {productOffers && productOffers.length > 0 && (
                  <div className="flex flex-col gap-2">
                    {productOffers.map(offer => (
                      <div key={offer._id} className="border border-gray-200 rounded p-3 flex items-center justify-between bg-white">
                        <div className="flex items-center gap-2">
                          <span className="bg-red-500 text-white font-mono-jb text-[11px] tracking-[0.05em] font-medium px-2 py-1 rounded">
                            {offer.discountPercent}% OFF
                          </span>
                          <span className="font-inter text-sm font-medium text-gray-700">{offer.title}</span>
                        </div>
                        {offer.discountCode && (
                          <span className="font-mono-jb text-[11px] tracking-[0.05em] text-gray-600 bg-gray-100 border border-gray-200 px-2 py-1 rounded">
                            Code: {offer.discountCode}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Bulk Pricing Table */}
                {product.wholesaleTiers && product.wholesaleTiers.length > 0 && (
                  <div className="flex flex-col gap-2">
                    <h3 className="font-inter text-lg font-medium text-gray-900">Bulk Pricing Deals</h3>
                    <div className="border border-gray-200 rounded overflow-hidden">
                      <table className="w-full text-left border-collapse">
                        <tbody>
                          {product.wholesaleTiers
                            .slice()
                            .sort((a, b) => a.minQuantity - b.minQuantity)
                            .map((tier, idx) => (
                              <tr key={idx} className={`border-b border-gray-200 last:border-b-0 ${idx % 2 === 0 ? 'bg-gray-50' : 'bg-white'}`}>
                                <td className="py-2 px-4 font-inter text-sm text-gray-900">{tier.minQuantity}+ units</td>
                                <td className="py-2 px-4 font-mono-jb text-[11px] tracking-[0.05em] text-gray-500 text-right">₹{tier.price.toLocaleString('en-IN')}/ea</td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Add to Cart Area */}
                <div className="flex flex-col gap-4 border border-gray-200 rounded p-6 bg-white">
                  <div className="flex items-center gap-4">
                    {/* Quantity Selector */}
                    <div className="flex items-center border border-gray-200 rounded h-12 w-32 bg-gray-50">
                      <button 
                        onClick={() => handleQtyChange('dec')}
                        className="flex-1 h-full flex items-center justify-center text-gray-400 hover:text-gray-900 transition-colors"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <div className="flex-1 h-full flex items-center justify-center border-x border-gray-200 font-mono-jb text-[12px] font-medium text-gray-900">
                        {qty}
                      </div>
                      <button 
                        onClick={() => handleQtyChange('inc')}
                        className="flex-1 h-full flex items-center justify-center text-gray-400 hover:text-gray-900 transition-colors"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Add to Cart Button */}
                    <button 
                      onClick={addToCartHandler}
                      disabled={product.countInStock === 0}
                      className={`flex-1 h-12 rounded font-inter text-base font-medium flex items-center justify-center gap-2 transition-colors ${
                        product.countInStock > 0 
                          ? 'bg-amber-400 text-gray-900 hover:bg-amber-500' 
                          : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                      }`}
                    >
                      <ShoppingCart className="h-5 w-5" />
                      Add to Cart
                    </button>
                  </div>

                  {/* Request Bulk Quote */}
                  <button 
                    onClick={() => setShowEnquiry(true)}
                    className="w-full h-12 border border-gray-900 text-gray-900 font-inter text-base font-medium rounded hover:bg-gray-50 transition-colors"
                  >
                    Request Custom Bulk Quote
                  </button>
                </div>

                {/* Delivery Estimate */}
                <div className="bg-amber-50 border border-gray-200 rounded p-6 flex flex-col gap-4">
                  <h3 className="font-inter text-lg font-medium text-gray-900">Delivery Estimate</h3>
                  <div className="flex flex-col gap-1">
                    <span className="font-mono-jb text-[11px] tracking-[0.05em] text-gray-500">Site Location</span>
                    <div className="flex items-center gap-2 font-inter text-sm text-gray-700">
                      <MapPin className="h-4 w-4 text-gray-400" />
                      <span>Deliver to: <strong className="text-gray-900">Site Location</strong></span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-mono-jb text-[11px] tracking-[0.05em] text-gray-500">Estimated Delivery by:</span>
                    <span className="font-inter text-base font-semibold text-gray-900">{formattedDeliveryDate}</span>
                  </div>
                </div>

                {/* Need Financing Link */}
                <a href="#" className="font-inter text-sm font-semibold text-gray-900 underline underline-offset-2 decoration-gray-300 w-fit">
                  Need Financing?
                </a>
              </div>

            </div>

            {/* Full-Width Bottom Sections */}
            <div className="mt-20 flex flex-col gap-20">

              {/* Product Highlights & Benefits */}
              <div className="flex flex-col gap-6">
                <h2 className="font-inter text-2xl font-semibold text-gray-900 border-b border-gray-200 pb-3">
                  Product Highlights &amp; Benefits
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  {highlights.map((highlight, index) => (
                    <div key={index} className="flex flex-col items-center text-center gap-3 p-4">
                      <div className="w-12 h-12 rounded bg-gray-100 flex items-center justify-center">
                        {highlight.icon}
                      </div>
                      <span className="font-inter text-sm font-medium text-gray-700">{highlight.text}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Technical Specifications */}
              <div className="flex flex-col gap-6">
                <h2 className="font-inter text-2xl font-semibold text-gray-900 border-b border-gray-200 pb-3">
                  Technical Specifications
                </h2>
                <div className="border border-gray-200 rounded overflow-hidden bg-white">
                  <table className="w-full text-left border-collapse">
                    <tbody>
                      {specs.map((spec, index) => (
                        <tr key={index} className={`border-b border-gray-200 last:border-b-0 ${index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}`}>
                          <th className="py-4 px-6 font-inter text-sm font-medium text-gray-900 w-1/2">{spec.label}</th>
                          <td className="py-4 px-6 font-inter text-sm text-gray-500 w-1/2 border-l border-gray-200">{spec.value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Customer Reviews */}
              <div className="flex flex-col gap-6">
                <h2 className="font-inter text-2xl font-semibold text-gray-900 border-b border-gray-200 pb-3">
                  Customer Reviews
                </h2>
                
                {(!product.reviews || product.reviews.length === 0) && (
                  <div className="border border-gray-200 rounded p-8 bg-white text-center">
                    <p className="font-inter text-sm text-gray-400">No reviews yet.</p>
                  </div>
                )}

                <div className="flex flex-col gap-4">
                  {product.reviews && product.reviews.map((review, index) => (
                    <div key={index} className="border border-gray-200 rounded p-6 bg-white flex flex-col gap-3">
                      {/* Reviewer Info */}
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-500">
                          <User className="h-5 w-5" />
                        </div>
                        <div className="flex flex-col">
                          <span className="font-inter text-sm font-medium text-gray-900">{review.name}</span>
                          <span className="font-mono-jb text-[11px] tracking-[0.05em] text-gray-400">
                            {new Date(review.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>

                      {/* Review Stars */}
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`h-4 w-4 ${
                              star <= review.rating ? 'fill-amber-400 text-amber-400' : 'text-gray-300'
                            }`}
                          />
                        ))}
                      </div>

                      {/* Review Comment */}
                      <p className="font-inter text-sm text-gray-700 leading-relaxed">{review.comment}</p>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Bulk Enquiry Modal */}
            {showEnquiry && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
                <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
                  <div className="bg-gradient-to-r from-amber-500 to-amber-600 p-6 text-white text-center">
                    <h3 className="text-2xl font-black mb-1">Request a Quote</h3>
                    <p className="text-sm font-medium opacity-90">For massive orders beyond our standard tiers.</p>
                  </div>
                  <form onSubmit={submitEnquiryHandler} className="p-6">
                    <div className="mb-4">
                      <label className="block text-sm font-bold text-gray-700 mb-2">Product</label>
                      <input type="text" disabled value={product.name} className="w-full bg-gray-100 border border-gray-200 rounded-lg p-3 text-gray-500 font-medium" />
                    </div>
                    <div className="mb-4">
                      <label className="block text-sm font-bold text-gray-700 mb-2">Estimated Quantity Needed</label>
                      <input 
                        type="number" 
                        required 
                        min="1"
                        placeholder="e.g. 500"
                        value={enquiryQty} 
                        onChange={(e) => setEnquiryQty(e.target.value)} 
                        className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-amber-400 outline-none" 
                      />
                    </div>
                    <div className="mb-6">
                      <label className="block text-sm font-bold text-gray-700 mb-2">Additional Notes / Delivery Requirements</label>
                      <textarea 
                        rows="3" 
                        required
                        placeholder="e.g. Need this delivered in tons to a high-security construction site."
                        value={enquiryNotes} 
                        onChange={(e) => setEnquiryNotes(e.target.value)} 
                        className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-amber-400 outline-none" 
                      ></textarea>
                    </div>
                    <div className="flex gap-3">
                      <button 
                        type="button" 
                        onClick={() => setShowEnquiry(false)}
                        className="flex-1 py-3 rounded-lg font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors"
                      >
                        Cancel
                      </button>
                      <button 
                        type="submit" 
                        disabled={enquiryLoading}
                        className="flex-1 py-3 rounded-lg font-bold text-slate-900 bg-amber-400 hover:bg-amber-500 transition-colors flex justify-center items-center"
                      >
                        {enquiryLoading ? <div className="h-5 w-5 border-2 border-slate-900 border-t-transparent rounded-full animate-spin"></div> : 'Submit Enquiry'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ProductPage;
