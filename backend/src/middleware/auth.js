import jwt from "jsonwebtoken";
import { store } from "../store/crmStore.js";
import { cacheStore } from "../config/redisClient.js";

const JWT_SECRET = process.env.JWT_SECRET || "clientsphere-super-secret-jwt-key-2026";

export function signToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      role: user.role,
      teamId: user.teamId,
    },
    JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
  );
}

export async function revokeToken(token) {
  await cacheStore.set(`denylist:jwt:${token}`, "revoked", "EX", 86400);
}

export async function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Authentication required (Missing Bearer token)" });
  }

  const token = authHeader.slice(7);
  try {
    const isRevoked = await cacheStore.get(`denylist:jwt:${token}`);
    if (isRevoked) {
      return res.status(401).json({ error: "Token has been revoked (Logged out)" });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = store.users.find((u) => u.id === decoded.sub);
    if (!user) {
      return res.status(401).json({ error: "Invalid token user" });
    }
    req.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      teamId: user.teamId,
    };
    req.token = token;
    next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired JWT token" });
  }
}

export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: `Forbidden: Role '${req.user.role}' lacks permission for this action`,
      });
    }
    next();
  };
}

export function canAccessRecord(user, record) {
  if (!user || !record) return false;
  if (user.role === "ADMIN") return true;
  if (user.role === "SALES_MANAGER") return record.teamId === user.teamId;
  if (user.role === "SALES_REP") return record.ownerId === user.id;
  if (user.role === "MARKETING_USER") return record.teamId === user.teamId;
  if (user.role === "SUPPORT_USER") return true;
  return false;
}

export function filterRecordsByScope(user, records) {
  if (user.role === "ADMIN" || user.role === "SUPPORT_USER") return records;
  if (user.role === "SALES_MANAGER" || user.role === "MARKETING_USER") {
    return records.filter((r) => r.teamId === user.teamId);
  }
  return records.filter((r) => r.ownerId === user.id);
}