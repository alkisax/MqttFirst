import type { ReactNode } from "react";

export interface AuthUser {
  username: string;
}

export interface AuthUserResponse {
  username: string;
}

export interface BackendLoginResponse {
  status: boolean;
  data: {
    token: string;
    user: AuthUserResponse;
  };
}

export interface UserAuthContextType {
  user: AuthUser | null;
  setUser: (user: AuthUser | null) => void;
  isLoading: boolean;
}

export interface UserProviderProps {
  children: ReactNode;
}
