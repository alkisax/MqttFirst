import type { LoginCredentials } from "../types/auth.types.js";

// Κάνει dependency-free validation στο μοναδικό public auth payload.
export const parseLoginCredentials = (body: unknown): LoginCredentials => {
  if (!body || typeof body !== "object") {
    throw new Error("Invalid login payload");
  }

  const { username, password } = body as Record<string, unknown>;
  const credentialsAreStrings =
    typeof username === "string" && typeof password === "string";

  if (!credentialsAreStrings || !username || !password) {
    throw new Error("Username and password are required");
  }
  return { username, password };
};
