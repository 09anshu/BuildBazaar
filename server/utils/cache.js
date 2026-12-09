const { getRedisClient, isRedisReady } = require('../config/redis');

/**
 * Cache-aside helper: returns parsed JSON from Redis if present,
 * otherwise executes fetcher(), stores result with TTL (seconds), and returns it.
 * Fails open to fetcher() if Redis is disconnected or errors.
 */
const getOrSetCache = async (key, ttlSeconds, fetcher) => {
  if (isRedisReady()) {
    try {
      const client = getRedisClient();
      const cached = await client.get(key);
      if (cached !== null) {
        return JSON.parse(cached);
      }
    } catch (err) {
      console.warn(`Redis GET error for key "${key}": ${err.message}`);
    }
  }

  const data = await fetcher();

  if (data !== undefined && data !== null && isRedisReady()) {
    try {
      const client = getRedisClient();
      await client.set(key, JSON.stringify(data), 'EX', ttlSeconds);
    } catch (err) {
      console.warn(`Redis SET error for key "${key}": ${err.message}`);
    }
  }

  return data;
};

/**
 * Deletes one or more exact cache keys from Redis.
 */
const invalidateCache = async (...keys) => {
  if (!isRedisReady() || keys.length === 0) return;

  try {
    const client = getRedisClient();
    await client.del(...keys);
  } catch (err) {
    console.warn(`Redis DEL error: ${err.message}`);
  }
};

/**
 * Deletes all keys matching a glob pattern (e.g. "products:list:*") using SCAN.
 */
const invalidatePattern = async (pattern) => {
  if (!isRedisReady()) return;

  try {
    const client = getRedisClient();
    let cursor = '0';
    do {
      const [nextCursor, keys] = await client.scan(cursor, 'MATCH', pattern, 'COUNT', 100);
      cursor = nextCursor;
      if (keys.length > 0) {
        await client.del(...keys);
      }
    } while (cursor !== '0');
  } catch (err) {
    console.warn(`Redis pattern invalidation error for "${pattern}": ${err.message}`);
  }
};

module.exports = {
  getOrSetCache,
  invalidateCache,
  invalidatePattern,
};
