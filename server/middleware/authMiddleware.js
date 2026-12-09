const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { getOrSetCache, invalidateCache } = require('../utils/cache');

const USER_AUTH_CACHE_TTL = 900; // 15 minutes

const invalidateUserAuthCache = async (userId) => {
  if (userId) {
    await invalidateCache(`user:auth:${userId}`);
  }
};

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      req.user = await getOrSetCache(
        `user:auth:${decoded.id}`,
        USER_AUTH_CACHE_TTL,
        async () => User.findById(decoded.id).select('-password').lean()
      );

      if (!req.user) {
        return res.status(401).json({ message: 'Not authorized, user not found' });
      }

      return next();
    } catch (error) {
      console.error(error);
      return res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
};

const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(401).json({ message: 'Not authorized as an admin' });
  }
};

const seller = (req, res, next) => {
  if (req.user && (req.user.role === 'seller' || req.user.role === 'admin')) {
    next();
  } else {
    res.status(401).json({ message: 'Not authorized as a seller' });
  }
};

const sales = (req, res, next) => {
  if (req.user && (req.user.role === 'sales' || req.user.role === 'admin')) {
    next();
  } else {
    res.status(401).json({ message: 'Not authorized as sales' });
  }
};

const support = (req, res, next) => {
  if (req.user && (req.user.role === 'support' || req.user.role === 'admin')) {
    next();
  } else {
    res.status(401).json({ message: 'Not authorized as support' });
  }
};

// Support or Admin only — for user lookup and order tracking (all)
const supportOrAdmin = (req, res, next) => {
  if (req.user && (req.user.role === 'support' || req.user.role === 'admin')) {
    next();
  } else {
    res.status(401).json({ message: 'Not authorized for this action' });
  }
};

const staff = (req, res, next) => {
  if (req.user && (req.user.role === 'admin' || req.user.role === 'sales' || req.user.role === 'support')) {
    next();
  } else {
    res.status(401).json({ message: 'Not authorized as staff' });
  }
};

module.exports = { protect, admin, seller, sales, support, supportOrAdmin, staff, invalidateUserAuthCache };
