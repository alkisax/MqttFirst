import "dotenv/config";
import type { Request } from "express";
import bcrypt from "bcrypt";
import jwt, { type JwtPayload, type SignOptions } from "jsonwebtoken";
import { consts } from "../../constants/constants.js";
import type { AuthUser, LoginCredentials } from "../types/auth.types.js";

type AuthEnvironmentVariable =
  | "ADMIN_USERNAME"
  | "ADMIN_PASSWORD_HASH"
  | "JWT_SECRET";

// Διαβάζει μια απαραίτητη μεταβλητή περιβάλλοντος χωρίς fallback τιμή.
const getRequiredEnv = (name: AuthEnvironmentVariable): string => {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not defined`);
  return value;
};

// Ελέγχει τα credentials του μοναδικού administrator με bcrypt.
const verifyAdminCredentials = async ({
  username,
  password,
}: LoginCredentials): Promise<boolean> => {
  const configuredUsername = getRequiredEnv("ADMIN_USERNAME");
  const configuredPasswordHash = getRequiredEnv("ADMIN_PASSWORD_HASH");
  const usernameMatches = username === configuredUsername;
  const passwordMatches = await bcrypt.compare(
    password,
    configuredPasswordHash,
  );
  return usernameMatches && passwordMatches;
};

// Δημιουργεί JWT με το ελάχιστο απαραίτητο payload και περιορισμένη διάρκεια.
const generateAccessToken = (user: AuthUser): string => {
  const options: SignOptions = {
    algorithm: consts.AUTH_ALGORITHM,
    expiresIn: consts.AUTH_EXPIRES_IN,
    subject: user.username,
  };

  return jwt.sign(
    { username: user.username },
    getRequiredEnv("JWT_SECRET"),
    options,
  );
};

// Επαληθεύει signature, algorithm και payload του JWT.
const verifyAccessToken = (token: string): JwtPayload => {
  const payload = jwt.verify(token, getRequiredEnv("JWT_SECRET"), {
    algorithms: [consts.AUTH_ALGORITHM],
  });

  if (typeof payload === "string" || typeof payload.username !== "string") {
    throw new Error("Invalid token payload");
  }

  return payload;
};

// Διαβάζει μόνο Bearer tokens από το Authorization header.
const getTokenFrom = (req: Request): string | null => {
  const authorization = req.get("authorization");
  if (!authorization?.toLowerCase().startsWith("bearer ")) return null;
  return authorization.slice(7).trim();
};

export const authService = {
  verifyAdminCredentials,
  generateAccessToken,
  verifyAccessToken,
  getTokenFrom,
};
