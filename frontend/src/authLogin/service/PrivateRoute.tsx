import { useContext, type ReactNode } from "react";
import { UserAuthContext } from "../context/AuthContext";

// Εμφανίζει protected περιεχόμενο μόνο όταν το Context έχει authenticated user.
const PrivateRoute = ({ children }: { children: ReactNode }) => {
  const { user, isLoading } = useContext(UserAuthContext);

  if (isLoading) {
    return <div className="p-10 text-slate-100">Loading authentication...</div>;
  }

  return user ? <>{children}</> : null;
};

export default PrivateRoute;
