import { v4 as uuidv4 } from "uuid";

const startTime = Date.now();

const metricsState = {
  totalRequests: 0,
  statusBuckets: {
    "2xx": 0,
    "4xx": 0,
    "5xx": 0,
  },
  totalDurationMs: 0,
  routeCounts: {},
};

export function requestObservability(req, res, next) {
  const incomingId = req.headers["x-request-id"];
  const requestId = incomingId ? String(incomingId) : `req-${uuidv4().slice(0, 12)}`;

  req.requestId = requestId;
  res.setHeader("X-Request-Id", requestId);

  const startedAt = process.hrtime.bigint();

  res.on("finish", () => {
    const durationMs = Number(process.hrtime.bigint() - startedAt) / 1e6;
    metricsState.totalRequests += 1;
    metricsState.totalDurationMs += durationMs;

    if (res.statusCode >= 500) metricsState.statusBuckets["5xx"] += 1;
    else if (res.statusCode >= 400) metricsState.statusBuckets["4xx"] += 1;
    else metricsState.statusBuckets["2xx"] += 1;

    const routeKey = `${req.method} ${req.baseUrl || req.path}`;
    metricsState.routeCounts[routeKey] = (metricsState.routeCounts[routeKey] || 0) + 1;
  });

  next();
}

export function getOperationalMetrics() {
  const avgLatencyMs =
    metricsState.totalRequests > 0
      ? Number((metricsState.totalDurationMs / metricsState.totalRequests).toFixed(2))
      : 0;

  return {
    uptimeSeconds: Math.floor((Date.now() - startTime) / 1000),
    totalRequests: metricsState.totalRequests,
    averageLatencyMs: avgLatencyMs,
    statusBuckets: { ...metricsState.statusBuckets },
    routeCounts: { ...metricsState.routeCounts },
  };
}

export function resetOperationalMetrics() {
  metricsState.totalRequests = 0;
  metricsState.totalDurationMs = 0;
  metricsState.statusBuckets = { "2xx": 0, "4xx": 0, "5xx": 0 };
  metricsState.routeCounts = {};
}