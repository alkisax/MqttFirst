import { createContext } from "react";
import type { UserAuthContextType } from "../types/types";

// Το Context μεταφέρει το authentication state στα components χωρίς prop drilling.
export const UserAuthContext = createContext<UserAuthContextType>({
  user: null,
  setUser: () => undefined,
  isLoading: true,
});
