import type { Request, Response } from "express";
import { authService } from "../services/auth.service.js";
import { parseLoginCredentials } from "../validation/auth.schema.js";

// Παραλαμβάνει credentials και επιστρέφει JWT μόνο σε επιτυχές login.
const login = async (req: Request, res: Response) => {
  try {
    const credentials = parseLoginCredentials(req.body);
    const credentialsAreValid =
      await authService.verifyAdminCredentials(credentials);

    if (!credentialsAreValid) {
      return res.status(401).json({
        status: false,
        message: "Invalid username or password",
      });
    }

    const token = authService.generateAccessToken({
      username: credentials.username,
    });

    return res.status(200).json({
      status: true,
      data: {
        token,
        user: { username: credentials.username },
      },
    });
  } catch (error) {
    // Missing environment variables indicate server configuration failure.
    if (error instanceof Error && /is not defined/.test(error.message)) {
      throw error;
    }

    return res.status(400).json({
      status: false,
      message: "Invalid login payload",
    });
  }
};

export const authController = { login };
