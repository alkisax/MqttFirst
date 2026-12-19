import { useContext, useState } from "react";
import axios from "axios";
import { UserAuthContext } from "../context/AuthContext";
import { TOKEN_KEY } from "../authFunctions";
import type { BackendLoginResponse } from "../types/types";

interface Props {
  url: string;
}

const LoginBackend = ({ url }: Props) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { setUser } = useContext(UserAuthContext);

  // Καλεί το backend login endpoint και δημιουργεί local frontend session.
  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);

    try {
      const response = await axios.post<BackendLoginResponse>(
        `${url}/auth/login`,
        { username, password },
      );
      const { token, user } = response.data.data;

      localStorage.setItem(TOKEN_KEY, token);
      setUser(user);
    } catch {
      setErrorMessage("Invalid username or password");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <label className="block text-sm font-medium" htmlFor="login-username">
        Username
      </label>
      <input
        id="login-username"
        className="w-full rounded border border-slate-600 bg-slate-800 p-3"
        value={username}
        onChange={(event) => setUsername(event.target.value)}
        autoComplete="username"
        required
      />

      <label className="block text-sm font-medium" htmlFor="login-password">
        Password
      </label>
      <input
        id="login-password"
        className="w-full rounded border border-slate-600 bg-slate-800 p-3"
        type="password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        autoComplete="current-password"
        required
      />

      {errorMessage && (
        <p className="text-center text-sm text-red-400">{errorMessage}</p>
      )}

      <button
        className="w-full rounded bg-blue-600 p-3 font-semibold hover:bg-blue-500 disabled:opacity-50"
        type="submit"
        disabled={isSubmitting}
      >
        {isSubmitting ? "Logging in..." : "Login"}
      </button>
    </form>
  );
};

export default LoginBackend;
