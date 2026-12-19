import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { authController } from "../controllers/auth.controller.js";

// Περιορίζει τις επαναλαμβανόμενες προσπάθειες login ανά client IP.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
});

const router = Router();
router.post("/login", loginLimiter, authController.login);

export default router;
