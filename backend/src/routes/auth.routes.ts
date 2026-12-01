import { Router } from "express";
import rateLimit from "express-rate-limit";
import * as authController from "../controllers/auth.controller";
import { authenticate } from "../middleware/auth.middleware";

const router = Router();

const isDevelopment =
  process.env.NODE_ENV === "development";

const isE2ETesting =
  isDevelopment &&
  process.env.E2E_TESTING === "true";

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  limit: isE2ETesting
    ? 2000
    : isDevelopment
      ? 200
      : 20,

  standardHeaders: true,
  legacyHeaders: false,

  message: {
    success: false,
    message: "Too many requests. Try again later.",
  },
});

router.post(
  "/register",
  authLimiter,
  authController.register
);

router.post(
  "/login",
  authLimiter,
  authController.login
);

router.post(
  "/refresh",
  authLimiter,
  authController.refresh
);

router.post("/logout", authController.logout);

router.get("/me", authenticate, authController.me);

export default router;