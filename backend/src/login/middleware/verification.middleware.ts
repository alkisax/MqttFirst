import type { NextFunction, Response } from "express";
import type { AuthRequest } from "../types/auth.types.js";
import { authService } from "../services/auth.service.js";

// Επαληθεύει το Bearer token πριν από κάθε προστατευμένο REST endpoint.
const verifyToken = (req: AuthRequest, res: Response, next: NextFunction) => {
  const token = authService.getTokenFrom(req);

  if (!token) {
    return res.status(401).json({ status: false, message: "No token provided" });
  }

  try {
    const payload = authService.verifyAccessToken(token);
    req.user = { username: payload.username as string };
    return next();
  } catch {
    return res.status(401).json({ status: false, message: "Invalid or expired token" });
  }
};

export const middleware = { verifyToken };
