import React, { useEffect, useState, useMemo } from 'react';
import { Link, useParams, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { listProducts } from '../store/slices/productSlice';
import { addToCart } from '../store/slices/cartSlice';
import getImageUrl from '../utils/getImageUrl';
import {
  Search,
  Filter,
  X,
  Grid,
  List as ListIcon,
  MapPin,
  SlidersHorizontal,
  ChevronRight,
  ChevronDown,
  ArrowRight,
  Star,
  Wrench,
  Building2,
  Factory,
  Tractor,
  HardHat,
  Zap,
  Droplet,
  Paintbrush
} from 'lucide-react';
import ProductCard from '../components/ProductCard';

const CATEGORIES = [
  { label: 'Cement', icon: '🧱' },
  { label: 'Steel', icon: '🔩' },
  { label: 'Tools', icon: '🔧' },
  { label: 'Machinery', icon: '🚜' },
  { label: 'Safety', icon: '🦺' },
  { label: 'Electrical', icon: '⚡' },
  { label: 'Plumbing', icon: '🔧' },
  { label: 'Paint', icon: '🎨' },
];

const ALL_MATERIAL_TYPES = {
  Cement: [
    { label: 'OPC Cement', icon: '🧱' },
    { label: 'PPC Cement', icon: '🧱' },
    { label: 'White Cement', icon: '🧱' },
    { label: 'Waterproof', icon: '💧' },
  ],
  Steel: [
    { label: 'Rebar', icon: '🔩' },
    { label: 'I-Beam', icon: '🏗️' },
    { label: 'Wire', icon: '🔗' },
    { label: 'Angle', icon: '📐' },
  ],
  Tools: [
    { label: 'Drill', icon: '🪛' },
    { label: 'Saw', icon: '🪚' },
    { label: 'Hammer', icon: '🔨' },
    { label: 'Measurement', icon: '📏' },
  ],
  Machinery: [
    { label: 'Mixer', icon: '🔄' },
    { label: 'Excavator', icon: '🚜' },
    { label: 'Compactor', icon: '🔨' },
    { label: 'Hoist', icon: '🏗️' },
  ],
  Safety: [
    { label: 'Helmet', icon: '⛑️' },
    { label: 'Gloves', icon: '🧤' },
    { label: 'Shoes', icon: '🥾' },
    { label: 'Mask', icon: '😷' },
    { label: 'Vest', icon: '🦺' },
  ],
  Electrical: [
    { label: 'Wire', icon: '⚡' },
    { label: 'MCB', icon: '🎛️' },
    { label: 'Pipe', icon: '🔌' },
    { label: 'Light', icon: '💡' },
  ],
  Plumbing: [
    { label: 'CPVC', icon: '🚰' },
    { label: 'PVC', icon: '💧' },
    { label: 'Pump', icon: '⚙️' },
    { label: 'Fittings', icon: '🔧' },
  ],
  Paint: [
    { label: 'Emulsion', icon: '🎨' },
    { label: 'Primer', icon: '🖌️' },
    { label: 'Waterproof', icon: '💧' },
  ],
};

const SORT_OPTIONS = [
  { label: 'Popular Now', value: 'popular' },
  { label: 'Cheapest First', value: 'price_asc' },
  { label: 'Newest Arrivals', value: 'newest' },
];

const AllProductsPage = () => {
  const { category: urlCategory, keyword: urlKeyword } = useParams();
  const dispatch = useDispatch();
  const location = useLocation();
  const { products, loading, error } = useSelector((state) => state.products);

  // Filters
  const [selectedCategories, setSelectedCategories] = useState(urlCategory ? [urlCategory] : []);
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [priceRange, setPriceRange] = useState([0, 100000]);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState('popular');
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // Sync category filter when navigating between navbar tabs
  useEffect(() => {
    if (urlCategory) {
      setSelectedCategories([urlCategory]);
    } else {
      setSelectedCategories([]);
    }
    // Reset other filters when switching categories via navbar
    setSelectedBrands([]);
    setSelectedTypes([]);
    setPriceRange([0, 100000]);
    setInStockOnly(false);
    setSortBy('popular');
  }, [urlCategory]);

  useEffect(() => {
    dispatch(listProducts({ keyword: urlKeyword || '', pageNumber: '', category: urlCategory || '', pageSize: 100 }));
  }, [dispatch, urlKeyword, urlCategory]);

  // Compute available filters based on selected category
  const availableBrands = useMemo(() => {
    let baseProducts = products;
    if (urlCategory) {
      baseProducts = baseProducts.filter(p => p.category === urlCategory);
    }
    return Array.from(new Set(baseProducts.map((p) => p.brand))).sort();
  }, [products, urlCategory]);

  const availableTypes = useMemo(() => {
    if (urlCategory && ALL_MATERIAL_TYPES[urlCategory]) {
      return ALL_MATERIAL_TYPES[urlCategory];
    }
    // If no category or unknown category, show a mixed sample
    return [
      { label: 'Cement', icon: '🧱' },
      { label: 'Steel Rebar', icon: '🔩' },
      { label: 'Tools', icon: '🔨' },
      { label: 'Machinery', icon: '🚜' },
      { label: 'Safety', icon: '🦺' },
    ];
  }, [urlCategory]);

  const toggleBrand = (brand) => {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
  };

  const toggleCategory = (cat) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const toggleType = (type) => {
    setSelectedTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  // Apply filters and sorting
  const filteredProducts = useMemo(() => {
    let result = [...products];

    // Client-side keyword search filtering (supplements server-side filter)
    if (urlKeyword && urlKeyword.trim()) {
      const term = urlKeyword.trim().toLowerCase();
      result = result.filter((p) =>
        p.name.toLowerCase().includes(term) ||
        (p.brand && p.brand.toLowerCase().includes(term)) ||
        (p.category && p.category.toLowerCase().includes(term)) ||
        (p.description && p.description.toLowerCase().includes(term))
      );
    }

    if (selectedCategories.length > 0) {
      result = result.filter((p) => selectedCategories.includes(p.category));
    }

    if (selectedBrands.length > 0) {
      result = result.filter((p) => selectedBrands.includes(p.brand));
    }

    if (selectedTypes.length > 0) {
      result = result.filter((p) =>
        selectedTypes.some(
          (t) =>
            p.category.toLowerCase().includes(t.toLowerCase()) ||
            p.name.toLowerCase().includes(t.toLowerCase())
        )
      );
    }

    if (inStockOnly) {
      result = result.filter((p) => p.countInStock > 0);
    }

    result = result.filter(
      (p) => p.price >= priceRange[0] && p.price <= priceRange[1]
    );

    switch (sortBy) {
      case 'price_asc':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'newest':
        result.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );
        break;
      case 'popular':
      default:
        result.sort((a, b) => b.rating - a.rating);
        break;
    }

    return result;
  }, [products, urlKeyword, selectedCategories, selectedBrands, selectedTypes, inStockOnly, priceRange, sortBy]);

  const addToCartHandler = (product) => {
    dispatch(
      addToCart({
        product: product._id,
        name: product.name,
        image: product.image,
        price: product.price,
        basePrice: product.price,
        wholesaleTiers: product.wholesaleTiers,
        countInStock: product.countInStock,
        qty: 1,
      })
    );
    console.log('Item added to cart!');
  };

  const selectedSortLabel =
    SORT_OPTIONS.find((o) => o.value === sortBy)?.label || 'Popular Now';

  const getCategoryCount = (categoryLabel) => {
    return products.filter((p) => p.category === categoryLabel).length;
  };

  const getCategoryIcon = (categoryLabel) => {
    switch (categoryLabel) {
      case 'Tools': return <Wrench className="w-[18px] h-[18px] text-outline group-hover:text-primary transition-colors" />;
      case 'Steel': return <Building2 className="w-[18px] h-[18px] text-outline group-hover:text-primary transition-colors" />;
      case 'Cement': return <Factory className="w-[18px] h-[18px] text-outline group-hover:text-primary transition-colors" />;
      case 'Machinery': return <Tractor className="w-[18px] h-[18px] text-outline group-hover:text-primary transition-colors" />;
      case 'Safety': return <HardHat className="w-[18px] h-[18px] text-outline group-hover:text-primary transition-colors" />;
      case 'Electrical': return <Zap className="w-[18px] h-[18px] text-outline group-hover:text-primary transition-colors" />;
      case 'Plumbing': return <Droplet className="w-[18px] h-[18px] text-outline group-hover:text-primary transition-colors" />;
      case 'Paint': return <Paintbrush className="w-[18px] h-[18px] text-outline group-hover:text-primary transition-colors" />;
      default: return <Wrench className="w-[18px] h-[18px] text-outline group-hover:text-primary transition-colors" />;
    }
  };

  const FilterSidebar = ({ onClose }) => (
    <div className="bg-surface-container-lowest border border-outline-variant rounded-lg p-md space-y-md max-h-[calc(100vh-120px)] overflow-y-auto">
      {/* Header */}
      <div className="flex justify-between items-center border-b border-outline-variant pb-sm">
        <h2 className="font-headline-md text-headline-md text-primary flex items-center gap-2">
          Filters
        </h2>
        {onClose ? (
          <button onClick={onClose} className="text-gray-500 hover:text-gray-900">
             <X className="h-5 w-5" />
          </button>
        ) : (
          <button
            onClick={() => {
              setSelectedCategories([]);
              setSelectedBrands([]);
              setSelectedTypes([]);
              setInStockOnly(false);
              setPriceRange([0, 100000]);
            }}
            className="font-label-sm text-label-sm text-on-surface-variant hover:text-primary transition-colors uppercase tracking-widest"
          >
            Clear All
          </button>
        )}
      </div>

      {/* Category Section */}
      {!urlCategory && (
        <div>
          <h3 className="font-label-sm text-label-sm text-on-surface-variant mb-xs uppercase tracking-widest">CATEGORY</h3>
          <ul className="space-y-base">
            {CATEGORIES.map((cat) => {
              const isSelected = selectedCategories.includes(cat.label);
              return (
                <li
                  key={cat.label}
                  onClick={() => toggleCategory(cat.label)}
                  className="flex justify-between items-center group cursor-pointer"
                >
                  <div className="flex items-center gap-xs">
                    {getCategoryIcon(cat.label)}
                    <span className={`font-body-md text-body-md group-hover:text-primary transition-colors ${isSelected ? 'text-primary font-semibold' : 'text-on-surface'}`}>
                      {cat.label}
                    </span>
                  </div>
                  <span className="font-label-sm text-label-sm text-on-surface-variant bg-surface px-xs py-base rounded">
                    {getCategoryCount(cat.label).toLocaleString('en-US')}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Brand Section */}
      {availableBrands.length > 0 && (
        <div className="pt-sm border-t border-outline-variant">
          <h3 className="font-label-sm text-label-sm text-on-surface-variant mb-xs uppercase tracking-widest">BRAND</h3>
          <div className="flex flex-wrap gap-xs">
            {availableBrands.map((brand) => (
              <button
                key={brand}
                onClick={() => toggleBrand(brand)}
                className={`border rounded px-sm py-xs font-body-md text-body-md cursor-pointer transition-colors ${
                  selectedBrands.includes(brand)
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-surface border-outline-variant text-on-surface hover:border-primary'
                }`}
              >
                {brand}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Material Types Section (Using original design but styled as Brand) */}
      {availableTypes.length > 0 && (
        <div className="pt-sm border-t border-outline-variant">
          <h3 className="font-label-sm text-label-sm text-on-surface-variant mb-xs uppercase tracking-widest">
            {urlCategory === 'Tools' || urlCategory === 'Machinery' ? 'EQUIPMENT TYPE' : 'MATERIAL TYPE'}
          </h3>
          <div className="flex flex-wrap gap-xs">
            {availableTypes.map((mat) => (
              <button
                key={mat.label}
                onClick={() => toggleType(mat.label)}
                className={`border rounded px-sm py-xs font-body-md text-body-md cursor-pointer transition-colors ${
                  selectedTypes.includes(mat.label)
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-surface border-outline-variant text-on-surface hover:border-primary'
                }`}
              >
                {mat.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Price Range Section */}
      <div className="pt-sm border-t border-outline-variant">
        <h3 className="font-label-sm text-label-sm text-on-surface-variant mb-xs uppercase tracking-widest">PRICE RANGE</h3>
        <div className="flex gap-sm items-center">
          <div className="relative w-full">
            <span className="absolute left-xs top-1/2 -translate-y-1/2 text-on-surface-variant font-label-sm">₹</span>
            <input
              type="number"
              placeholder="Min"
              value={priceRange[0] === 0 ? '' : priceRange[0]}
              onChange={(e) => setPriceRange([Number(e.target.value) || 0, priceRange[1]])}
              className="w-full pl-md pr-xs py-xs bg-surface border border-outline-variant rounded focus:border-primary focus:ring-0 font-body-md text-body-md"
            />
          </div>
          <span className="text-on-surface-variant">-</span>
          <div className="relative w-full">
            <span className="absolute left-xs top-1/2 -translate-y-1/2 text-on-surface-variant font-label-sm">₹</span>
            <input
              type="number"
              placeholder="Max"
              value={priceRange[1] === 100000 ? '' : priceRange[1]}
              onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value) || 100000])}
              className="w-full pl-md pr-xs py-xs bg-surface border border-outline-variant rounded focus:border-primary focus:ring-0 font-body-md text-body-md"
            />
          </div>
        </div>
      </div>

      {/* Toggles */}
      <div className="pt-sm border-t border-outline-variant space-y-sm">
        <label className="flex items-center justify-between cursor-pointer">
          <span className="font-body-md text-body-md text-on-surface">In Stock Only</span>
          <div className="relative">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-10 h-6 bg-outline-variant peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
          </div>
        </label>
        <label className="flex items-center justify-between cursor-pointer">
          <span className="font-body-md text-body-md text-on-surface">Pro Rated</span>
          <div className="relative">
            <input type="checkbox" className="sr-only peer" />
            <div className="w-10 h-6 bg-outline-variant peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
          </div>
        </label>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Page Header */}
      {urlCategory && (
        <div className="bg-gradient-to-r from-[#0f1117] to-[#181b24] px-4 py-6">
          <div className="max-w-screen-2xl mx-auto">
            <p className="text-sm text-white/50 mb-1">
              <Link to="/" className="hover:text-white transition-colors">Home</Link>
              {' / '}
              <Link to="/all-products" className="hover:text-white transition-colors">All Products</Link>
              {urlCategory && (
                <>
                  {' / '}
                  <span className="text-[#f5a623]">{urlCategory}</span>
                </>
              )}
              {urlKeyword && (
                <>
                  {' / '}
                  <span className="text-[#f5a623]">Search: "{urlKeyword}"</span>
                </>
              )}
            </p>
            <h1 className="text-3xl font-black text-white">
              {urlKeyword ? `Results for "${urlKeyword}"` : urlCategory}
            </h1>
            <p className="text-sm text-white/60 mt-1">
              {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''} found
            </p>
          </div>
        </div>
      )}

      {/* Top bar */}
      <div className="border-b border-gray-200 bg-white px-4 py-3">
        <div className="max-w-screen-2xl mx-auto flex items-center justify-between">
          <p className="text-sm text-gray-600">
            Showing{' '}
            <span className="font-bold text-gray-900">
              1-{Math.min(24, filteredProducts.length)}
            </span>{' '}
            of{' '}
            <span className="font-bold text-gray-900">
              {filteredProducts.length}
            </span>{' '}
            results
          </p>

          <div className="flex items-center gap-3">
            {/* Mobile filter toggle */}
            <button
              onClick={() => setIsMobileFilterOpen(true)}
              className="flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-semibold text-gray-700 lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4" /> Filters
            </button>

            {/* Sort dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsSortOpen(!isSortOpen)}
                className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition-colors hover:border-amber-400"
              >
                Sort By:{' '}
                <span className="text-amber-700">{selectedSortLabel}</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${isSortOpen ? 'rotate-180' : ''}`}
                />
              </button>
              {isSortOpen && (
                <div className="absolute right-0 top-full z-40 mt-1 w-48 rounded-lg border border-gray-200 bg-white py-1 shadow-xl">
                  {SORT_OPTIONS.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => {
                        setSortBy(option.value);
                        setIsSortOpen(false);
                      }}
                      className={`block w-full px-4 py-2 text-left text-sm transition-colors ${sortBy === option.value
                          ? 'bg-amber-50 font-bold text-amber-800'
                          : 'text-gray-700 hover:bg-gray-50'
                        }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-screen-2xl mx-auto flex gap-6 px-4 py-6">
        {/* Sidebar - Desktop */}
        <aside className="hidden w-64 shrink-0 lg:block">
          <div className="sticky top-28">
            <FilterSidebar />
          </div>
        </aside>

        {/* Mobile filter drawer */}
        {isMobileFilterOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div
              className="absolute inset-0 bg-black/40"
              onClick={() => setIsMobileFilterOpen(false)}
            />
            <div className="absolute bottom-0 left-0 right-0 max-h-[85vh] overflow-y-auto rounded-t-3xl bg-white p-6">
              <FilterSidebar onClose={() => setIsMobileFilterOpen(false)} />
            </div>
          </div>
        )}

        {/* Product Grid */}
        <div className="flex-1">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-amber-400 border-t-transparent" />
            </div>
          ) : error ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center text-red-700">
              {error}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
              <p className="text-lg font-semibold text-gray-900">
                No products found
              </p>
              <p className="mt-2 text-sm text-gray-500">
                Try adjusting your filters to see more results.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 xl:gap-8">
              {filteredProducts.map((product) => (
                <article
                  key={product._id}
                  className="w-full bg-white border border-gray-200 rounded p-5 flex flex-col gap-4 font-inter"
                >
                  {/* Image Container */}
                  <Link
                    to={`/product/${product._id}`}
                    className="block"
                  >
                    <div className="w-full aspect-[4/5] bg-gray-50 rounded overflow-hidden flex items-center justify-center p-4 relative">
                      <img
                        src={getImageUrl(product.image)}
                        alt={product.name}
                        className="w-full h-full object-cover rounded mix-blend-multiply"
                      />

                      {/* Status Badge */}
                      <div className="absolute top-3 left-3 bg-white/80 backdrop-blur-sm border border-gray-200 px-2 py-1 rounded">
                        <span className={`font-mono-jb text-[11px] font-medium tracking-[0.05em] ${product.countInStock > 0 ? 'text-gray-800' : 'text-red-600'}`}>
                          {product.countInStock > 0 ? 'IN STOCK' : 'OUT OF STOCK'}
                        </span>
                      </div>
                    </div>
                  </Link>

                  {/* Product Details */}
                  <div className="flex flex-col gap-2 pt-1 flex-1">
                    {/* Category */}
                    <span className="font-mono-jb text-[11px] font-medium tracking-[0.05em] text-gray-400 uppercase">
                      {product.category}
                    </span>

                    {/* Title */}
                    <Link
                      to={`/product/${product._id}`}
                      className="font-inter text-xl font-medium text-gray-900 leading-tight"
                    >
                      {product.name}
                    </Link>

                    {/* Rating */}
                    <div className="flex items-center gap-2">
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-4 w-4 ${i < Math.floor(product.rating)
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-gray-300'
                              }`}
                          />
                        ))}
                      </div>
                      <span className="font-mono-jb text-[11px] text-gray-400">
                        ({product.numReviews})
                      </span>
                    </div>

                    {/* Price & Action */}
                    <div className="flex items-end justify-between mt-auto pt-3">
                      <div className="flex flex-col">
                        <span className="font-mono-jb text-[11px] font-medium tracking-[0.15em] text-gray-400 uppercase mb-1">Price</span>
                        <span className="font-inter text-2xl font-semibold text-gray-900">
                          ₹{product.price.toLocaleString('en-IN')}
                        </span>
                      </div>

                      {product.countInStock > 0 ? (
                        <button
                          onClick={() => addToCartHandler(product)}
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
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AllProductsPage;
