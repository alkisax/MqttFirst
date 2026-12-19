import { useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";
import type { AuthUser, UserProviderProps } from "../types/types";
import { clearSession, TOKEN_KEY } from "../authFunctions";
import { UserAuthContext } from "./AuthContext";

// Διαβάζει τον αποθηκευμένο user χωρίς να διακόπτει το application αν το JSON είναι κατεστραμμένο.
const readStoredUser = (): AuthUser | null => {
  try {
    const storedUser = localStorage.getItem("authUser");
    return storedUser ? (JSON.parse(storedUser) as AuthUser) : null;
  } catch {
    clearSession();
    return null;
  }
};

// Παρέχει το authentication state και επαναφέρει μια έγκυρη session από το localStorage.
export const UserProvider = ({ children }: UserProviderProps) => {
  const [user, setUserState] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Ενημερώνει το React state και συγχρονίζει τη session με το localStorage.
  const setUser = (nextUser: AuthUser | null) => {
    setUserState(nextUser);

    if (nextUser) {
      localStorage.setItem("authUser", JSON.stringify(nextUser));
      return;
    }

    clearSession();
  };

  useEffect(() => {
    // Επαναφέρει session μόνο όταν υπάρχει μη ληγμένο JWT.
    const restoreSession = () => {
      const token = localStorage.getItem(TOKEN_KEY);

      if (!token) {
        setUserState(null);
        setIsLoading(false);
        return;
      }

      try {
        const decodedToken = jwtDecode<{ exp?: number; username?: string }>(token);
        const tokenIsValid =
          typeof decodedToken.exp === "number" &&
          decodedToken.exp * 1000 > Date.now() &&
          typeof decodedToken.username === "string";

        if (!tokenIsValid) {
          throw new Error("Expired or invalid token");
        }

        const username = decodedToken.username;

        if (typeof username !== "string") {
          throw new Error("Token username is missing");
        }

        setUserState(readStoredUser() ?? { username });
      } catch {
        clearSession();
        setUserState(null);
      } finally {
        setIsLoading(false);
      }
    };

    const expireSession = () => {
      clearSession();
      setUserState(null);
    };

    window.addEventListener("auth-expired", expireSession);
    restoreSession();

    return () => window.removeEventListener("auth-expired", expireSession);
  }, []);

  return (
    <UserAuthContext.Provider value={{ user, setUser, isLoading }}>
      {children}
    </UserAuthContext.Provider>
  );
};
