import React from 'react';
import { Link } from 'react-router-dom';
import { Star, ArrowRight } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart } from '../store/slices/cartSlice';
import { toast } from 'react-toastify';
import getImageUrl from '../utils/getImageUrl';

const ProductCard = ({ product }) => {
  const dispatch = useDispatch();
  const { offers } = useSelector(state => state.offers);

  // Find the best applicable offer
  const applicableOffers = offers?.filter(offer =>
    offer.isActive &&
    (offer.applicableProducts?.length === 0 || offer.applicableProducts?.includes(product._id))
  ) || [];

  const bestOffer = applicableOffers.sort((a, b) => b.discountPercent - a.discountPercent)[0];

  const addToCartHandler = (e) => {
    e.preventDefault();
    dispatch(addToCart({
      product: product._id,
      name: product.name,
      image: product.image,
      price: product.price,
      basePrice: product.price,
      wholesaleTiers: product.wholesaleTiers,
      countInStock: product.countInStock,
      qty: 1,
    }));
  };

  return (
    <article className="w-full bg-white border border-gray-200 rounded p-5 flex flex-col gap-4 font-inter">
      {/* Image Container */}
      <Link to={`/product/${product._id}`} className="block">
        <div className="w-full aspect-[4/5] bg-gray-50 rounded overflow-hidden flex items-center justify-center p-4 relative">
          <img
            className="w-full h-full object-cover rounded mix-blend-multiply"
            src={getImageUrl(product.image)}
            alt={product.name}
          />

          {/* Status Badge */}
          <div className="absolute top-3 left-3 bg-white/80 backdrop-blur-sm border border-gray-200 px-2 py-1 rounded">
            <span className={`font-mono-jb text-[11px] font-medium tracking-[0.05em] ${product.countInStock > 0 ? 'text-gray-800' : 'text-red-600'}`}>
              {product.countInStock > 0 ? 'IN STOCK' : 'OUT OF STOCK'}
            </span>
          </div>

          {/* Discount Badge */}
          {bestOffer && (
            <div className="absolute top-3 right-3 bg-red-500 text-white px-2 py-1 rounded">
              <span className="font-mono-jb text-[11px] font-medium tracking-[0.05em]">
                {bestOffer.discountPercent}% OFF
              </span>
            </div>
          )}
        </div>
      </Link>

      {/* Product Details */}
      <div className="flex flex-col gap-2 pt-1">
        {/* Category */}
        <span className="font-mono-jb text-[11px] font-medium tracking-[0.05em] text-gray-400 uppercase">
          {product.category}
        </span>

        {/* Title */}
        <h2 className="font-inter text-xl font-medium text-gray-900 leading-tight">
          <Link to={`/product/${product._id}`}>{product.name}</Link>
        </h2>

        {/* Rating */}
        <div className="flex items-center gap-2">
          <div className="flex">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`h-4 w-4 ${i < Math.floor(product.rating) ? 'text-amber-400 fill-amber-400' : 'text-gray-300'}`}
              />
            ))}
          </div>
          <span className="font-mono-jb text-[11px] text-gray-400">({product.numReviews})</span>
        </div>

        {/* Price & Action */}
        <div className="flex items-end justify-between mt-3">
          <div className="flex flex-col">
            <span className="font-mono-jb text-[11px] font-medium tracking-[0.15em] text-gray-400 uppercase mb-1">Price</span>
            <span className="font-inter text-2xl font-semibold text-gray-900">₹{product.price.toLocaleString('en-IN')}</span>
          </div>

          {product.countInStock > 0 ? (
            <button
              onClick={addToCartHandler}
              className="group flex items-center gap-1.5 pb-1 border-b border-gray-900 text-gray-900 cursor-pointer transition-colors hover:border-[#C2410C] hover:text-[#C2410C]"
            >
              <span className="font-mono-jb text-[11px] font-medium tracking-[0.05em] uppercase">Add to cart</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
          ) : (
            <span className="font-mono-jb text-[11px] font-medium tracking-[0.05em] uppercase text-gray-400 pb-1">
              Unavailable
            </span>
          )}
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
