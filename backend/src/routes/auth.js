import { Router } from "express";
import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";
import { z } from "zod";
import { store, logAudit } from "../store/crmStore.js";
import { authenticate, revokeToken, signToken } from "../middleware/auth.js";
import { authRateLimiter } from "../middleware/rateLimiter.js";

const router = Router();

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  role: z
    .enum(["ADMIN", "SALES_MANAGER", "SALES_REP", "MARKETING_USER", "SUPPORT_USER"])
    .default("SALES_REP"),
  teamId: z.string().default("team-west"),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

router.post("/register", authRateLimiter, (req, res, next) => {
  try {
    const payload = registerSchema.parse(req.body);
    const exists = store.users.find((u) => u.email.toLowerCase() === payload.email.toLowerCase());
    if (exists) {
      return res.status(409).json({ error: "User with this email already exists" });
    }

    const newUser = {
      id: `usr-${uuidv4().slice(0, 8)}`,
      name: payload.name,
      email: payload.email.toLowerCase(),
      passwordHash: bcrypt.hashSync(payload.password, 8),
      role: payload.role,
      teamId: payload.teamId,
    };
    store.users.push(newUser);
    logAudit({ entityType: "USER", entityId: newUser.id, action: "REGISTERED", actorId: newUser.id });

    const token = signToken(newUser);
    res.status(201).json({
      token,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        teamId: newUser.teamId,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post("/login", authRateLimiter, (req, res, next) => {
  try {
    const { email, password } = loginSchema.parse(req.body);
    const user = store.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const token = signToken(user);
    logAudit({ entityType: "USER", entityId: user.id, action: "LOGGED_IN", actorId: user.id });

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        teamId: user.teamId,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post("/logout", authenticate, async (req, res) => {
  await revokeToken(req.token);
  logAudit({ entityType: "USER", entityId: req.user.id, action: "LOGGED_OUT", actorId: req.user.id });
  res.json({ message: "Logged out successfully; token revoked." });
});

router.get("/me", authenticate, (req, res) => {
  res.json({ user: req.user });
});

export default router;