import Redis from "ioredis";

class MemoryRedisFallback {
  constructor() {
    this.store = new Map();
  }

  async get(key) {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (entry.expiresAt && Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }
    return entry.value;
  }

  async set(key, value, mode, ttlSeconds) {
    const expiresAt =
      mode === "EX" && typeof ttlSeconds === "number"
        ? Date.now() + ttlSeconds * 1000
        : null;
    this.store.set(key, { value, expiresAt });
    return "OK";
  }

  async del(...keys) {
    let count = 0;
    for (const k of keys) {
      if (this.store.delete(k)) count += 1;
    }
    return count;
  }

  async keys(pattern) {
    const prefix = pattern.replace("*", "");
    return Array.from(this.store.keys()).filter((k) => k.startsWith(prefix));
  }

  async flushall() {
    this.store.clear();
    return "OK";
  }
}

let client;
let mode = "memory-fallback";

if (process.env.REDIS_URL && process.env.NODE_ENV !== "test") {
  try {
    const realRedis = new Redis(process.env.REDIS_URL, {
      maxRetriesPerRequest: 1,
      lazyConnect: true,
    });
    realRedis.on("error", () => {
      // Fallback safely handled if Redis daemon is unreachable
    });
    client = realRedis;
    mode = "redis-live";
  } catch {
    client = new MemoryRedisFallback();
  }
} else {
  client = new MemoryRedisFallback();
}

export const cacheStore = client;
export const cacheMode = mode;

export async function invalidateCachePrefix(prefix) {
  const keys = await cacheStore.keys(`${prefix}*`);
  if (keys.length > 0) {
    await cacheStore.del(...keys);
  }
}