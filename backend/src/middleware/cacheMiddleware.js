import { cacheStore, invalidateCachePrefix } from "../config/redisClient.js";

export function cacheResponse(prefix, ttlSeconds = 60) {
  return async (req, res, next) => {
    if (req.method !== "GET") return next();

    const userScope = req.user ? `${req.user.id}:${req.user.role}` : "public";
    const cacheKey = `${prefix}:${userScope}:${req.originalUrl}`;

    try {
      const cached = await cacheStore.get(cacheKey);
      if (cached) {
        res.setHeader("X-Cache", "HIT");
        return res.status(200).json(JSON.parse(cached));
      }

      res.setHeader("X-Cache", "MISS");
      const originalJson = res.json.bind(res);
      res.json = (body) => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          cacheStore.set(cacheKey, JSON.stringify(body), "EX", ttlSeconds).catch(() => {});
        }
        return originalJson(body);
      };
      next();
    } catch {
      next();
    }
  };
}

export function clearCacheOnMutation(prefix) {
  return async (req, res, next) => {
    res.on("finish", () => {
      if (["POST", "PATCH", "PUT", "DELETE"].includes(req.method) && res.statusCode < 400) {
        invalidateCachePrefix(prefix).catch(() => {});
      }
    });
    next();
  };
}