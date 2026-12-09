const Redis = require('ioredis');

const getRedisUrl = () => process.env.REDIS_URL || 'redis://127.0.0.1:6379';
const isRedisDisabled = () => process.env.REDIS_ENABLED === 'false';

let redisClient = null;
let hasLoggedError = false;

const buildRetryStrategy = () => (times) => {
  if (times > 5) {
    // Back off to 30s intervals after initial retries to avoid log/CPU spam
    return 30000;
  }
  return Math.min(times * 500, 3000);
};

/**
 * Returns the shared Redis client used for caching, auth lookup, and cart storage.
 * Configured with enableOfflineQueue: false so requests fall back to MongoDB
 * immediately if Redis is unavailable.
 */
const getRedisClient = () => {
  if (isRedisDisabled()) {
    return null;
  }

  if (!redisClient) {
    redisClient = new Redis(getRedisUrl(), {
      enableOfflineQueue: false,
      maxRetriesPerRequest: 1,
      connectTimeout: 3000,
      retryStrategy: buildRetryStrategy(),
      lazyConnect: false,
    });

    redisClient.on('ready', () => {
      hasLoggedError = false;
      console.log('Redis connected and ready');
    });

    redisClient.on('error', (err) => {
      if (!hasLoggedError) {
        console.warn(`Redis unavailable (${err.message}). Falling back to MongoDB/in-memory behavior.`);
        hasLoggedError = true;
      }
    });
  }

  return redisClient;
};

/**
 * Checks if the shared Redis client is currently connected and ready.
 */
const isRedisReady = () => {
  const client = getRedisClient();
  return Boolean(client && client.status === 'ready');
};

/**
 * Creates a dedicated Redis connection for BullMQ queues/workers.
 * BullMQ requires maxRetriesPerRequest: null.
 */
const createBullMQConnection = () => {
  if (isRedisDisabled()) {
    return null;
  }

  const conn = new Redis(getRedisUrl(), {
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
    connectTimeout: 3000,
    retryStrategy: buildRetryStrategy(),
  });

  let logged = false;
  conn.on('ready', () => {
    logged = false;
  });
  conn.on('error', (err) => {
    if (!logged) {
      console.warn(`BullMQ Redis connection error (${err.message}).`);
      logged = true;
    }
  });

  return conn;
};

module.exports = {
  getRedisUrl,
  getRedisClient,
  isRedisReady,
  createBullMQConnection,
  isRedisDisabled,
};
