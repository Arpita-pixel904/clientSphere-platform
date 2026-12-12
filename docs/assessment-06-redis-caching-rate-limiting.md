# Assessment 06 — Redis Caching, Token Denylist & Rate Limiting

## Production Resilience Patterns
- **Dual-Mode Redis Client (`redisClient.js`):** Connects to `REDIS_URL` via `ioredis` in production and falls back cleanly to a TTL-aware in-memory cache when Redis is offline or during automated test runs.
- **Scoped Cache-Aside Middleware:** Keys include `userId:role` so cached responses never leak cross-team or cross-user records, and mutations automatically purge matching cache prefixes.
- **JWT Revocation Denylist:** `POST /api/auth/logout` stores revoked tokens in Redis (`denylist:jwt:<token>`) with 24-hour TTL.
- **Tiered Rate Limiting:** Separate sliding-window rate limiters protect `/api/auth` (brute force), `/api/ai` (token cost), and `/api/*` (general traffic).