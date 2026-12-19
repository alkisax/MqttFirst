import type { Request } from "express";

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface AuthUser {
  username: string;
}

// Επεκτείνει το Express request μόνο με τα στοιχεία του authenticated admin.
export interface AuthRequest extends Request {
  user?: AuthUser;
}
