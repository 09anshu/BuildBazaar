const Product = require('../models/Product');
const { getOrSetCache, invalidateCache, invalidatePattern } = require('../utils/cache');

const PRODUCT_CACHE_TTL = 300; // 5 minutes

const invalidateProductCaches = async (productId) => {
  const keys = ['products:top'];
  if (productId) {
    keys.push(`products:detail:${productId}`, `products:recs:${productId}`);
  }
  await Promise.all([
    invalidateCache(...keys),
    invalidatePattern('products:list:*'),
    invalidatePattern('products:recs:*'),
  ]);
};

// @desc    Fetch all products
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res) => {
  const pageSize = Number(req.query.pageSize) || 12;
  const page = Number(req.query.pageNumber) || 1;
  const rawKeyword = (req.query.keyword || '').trim();
  const rawCategory = (req.query.category || '').trim();

  const cacheKey = `products:list:ps=${pageSize}:p=${page}:cat=${encodeURIComponent(rawCategory)}:kw=${encodeURIComponent(rawKeyword.toLowerCase())}`;

  const result = await getOrSetCache(cacheKey, PRODUCT_CACHE_TTL, async () => {
    const keyword = rawKeyword
      ? {
          $or: [
            { name: { $regex: rawKeyword, $options: 'i' } },
            { brand: { $regex: rawKeyword, $options: 'i' } },
            { category: { $regex: rawKeyword, $options: 'i' } },
            { description: { $regex: rawKeyword, $options: 'i' } },
          ],
        }
      : {};

    const category = rawCategory ? { category: rawCategory } : {};

    const count = await Product.countDocuments({ ...keyword, ...category });
    const products = await Product.find({ ...keyword, ...category })
      .limit(pageSize)
      .skip(pageSize * (page - 1))
      .lean();

    return { products, page, pages: Math.ceil(count / pageSize) };
  });

  res.json(result);
};

// @desc    Fetch single product
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res) => {
  const product = await getOrSetCache(
    `products:detail:${req.params.id}`,
    PRODUCT_CACHE_TTL,
    async () => Product.findById(req.params.id).lean()
  );

  if (product) {
    res.json(product);
  } else {
    res.status(404).json({ message: 'Product not found' });
  }
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Seller/Admin
const deleteProduct = async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (product) {
    if (
      product.user.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      res.status(401).json({ message: 'Not authorized' });
      return;
    }

    await product.deleteOne();
    await invalidateProductCaches(req.params.id);
    res.json({ message: 'Product removed' });
  } else {
    res.status(404).json({ message: 'Product not found' });
  }
};

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Seller/Admin
const createProduct = async (req, res) => {
  const { name, price, description, image, brand, category, countInStock } =
    req.body;

  const product = new Product({
    name: name || 'Sample name',
    price: price || 0,
    user: req.user._id,
    image: image || '/images/sample.jpg',
    brand: brand || 'Sample brand',
    category: category || 'Sample category',
    countInStock: countInStock || 0,
    numReviews: 0,
    description: description || 'Sample description',
  });

  const createdProduct = await product.save();
  await invalidateProductCaches(createdProduct._id);
  res.status(201).json(createdProduct);
};

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Seller/Admin
const updateProduct = async (req, res) => {
  const { name, price, description, image, brand, category, countInStock } =
    req.body;

  const product = await Product.findById(req.params.id);

  if (product) {
    if (
      product.user.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      res.status(401).json({ message: 'Not authorized' });
      return;
    }

    product.name = name || product.name;
    product.price = price || product.price;
    product.description = description || product.description;
    product.image = image || product.image;
    product.brand = brand || product.brand;
    product.category = category || product.category;
    product.countInStock = countInStock || product.countInStock;

    const updatedProduct = await product.save();
    await invalidateProductCaches(updatedProduct._id);
    res.json(updatedProduct);
  } else {
    res.status(404).json({ message: 'Product not found' });
  }
};

// @desc    Create new review
// @route   POST /api/products/:id/reviews
// @access  Private
const createProductReview = async (req, res) => {
  const { rating, comment } = req.body;

  const product = await Product.findById(req.params.id);

  if (product) {
    const alreadyReviewed = product.reviews.find(
      (r) => r.user.toString() === req.user._id.toString()
    );

    if (alreadyReviewed) {
      res.status(400).json({ message: 'Product already reviewed' });
      return;
    }

    const review = {
      name: req.user.name,
      rating: Number(rating),
      comment,
      user: req.user._id,
    };

    product.reviews.push(review);

    product.numReviews = product.reviews.length;

    product.rating =
      product.reviews.reduce((acc, item) => item.rating + acc, 0) /
      product.reviews.length;

    await product.save();
    await invalidateProductCaches(product._id);
    res.status(201).json({ message: 'Review added' });
  } else {
    res.status(404).json({ message: 'Product not found' });
  }
};

// @desc    Get top rated products
// @route   GET /api/products/top
// @access  Public
const getTopProducts = async (req, res) => {
  const products = await getOrSetCache('products:top', PRODUCT_CACHE_TTL, async () =>
    Product.find({}).sort({ rating: -1 }).limit(3).lean()
  );
  res.json(products);
};

// @desc    Get products by seller
// @route   GET /api/products/seller
// @access  Private/Seller
const getSellerProducts = async (req, res) => {
  const products = await Product.find({ user: req.user._id });
  res.json(products);
};

// @desc    Get recommended products
// @route   GET /api/products/:id/recommendations
// @access  Public
const getRecommendations = async (req, res) => {
  const recommendations = await getOrSetCache(
    `products:recs:${req.params.id}`,
    PRODUCT_CACHE_TTL,
    async () => {
      const product = await Product.findById(req.params.id).lean();
      if (!product) return null;

      return Product.find({
        category: product.category,
        _id: { $ne: product._id },
      })
        .limit(4)
        .lean();
    }
  );

  if (recommendations) {
    res.json(recommendations);
  } else {
    res.status(404).json({ message: 'Product not found' });
  }
};

module.exports = {
  getProducts,
  getProductById,
  deleteProduct,
  createProduct,
  updateProduct,
  createProductReview,
  getTopProducts,
  getSellerProducts,
  getRecommendations,
};
