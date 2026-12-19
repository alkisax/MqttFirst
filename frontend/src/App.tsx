import { useContext, useState } from "react";
import axios from "axios";
import Login from "./authLogin/Login";
import PrivateRoute from "./authLogin/service/PrivateRoute";
import { UserAuthContext } from "./authLogin/context/AuthContext";
import { authApi, clearSession } from "./authLogin/authFunctions";

const pins = ["18", "19", "23", "25", "26", "builtin"];

const Controller = () => {
  const { setUser } = useContext(UserAuthContext);
  const [message, setMessage] = useState("");

  // Στέλνει την εντολή στο προστατευμένο backend endpoint.
  const handleClick = async (pin: string) => {
    try {
      const response = await authApi.post(`/api/mqtt/gpio/${pin}`, {
        command: "TOGGLE",
      });
      setMessage(response.data);
    } catch (error) {
      // Τα 401 καθαρίζονται κεντρικά από το Axios interceptor.
      const requestFailedForAnotherReason =
        !axios.isAxiosError(error) || error.response?.status !== 401;
      if (requestFailedForAnotherReason) {
        setMessage("Command failed");
      }
    }
  };

  // Καθαρίζει τόσο το token όσο και το React authentication state.
  const handleLogout = () => {
    clearSession();
    setUser(null);
  };

  return (
    <main className="min-h-screen bg-slate-950 p-10 text-slate-100">
      <div className="mb-8 flex max-w-xl items-center justify-between">
        <h1 className="text-3xl font-bold">ESP32 MQTT Controller</h1>
        <button
          onClick={handleLogout}
          className="rounded bg-slate-700 px-4 py-2 hover:bg-slate-600"
        >
          Logout
        </button>
      </div>
      <div className="grid max-w-xl grid-cols-2 gap-4">
        {pins.map((pin) => (
          <button
            key={pin}
            onClick={() => void handleClick(pin)}
            className="cursor-pointer rounded-lg bg-blue-600 p-5 text-white hover:bg-blue-700"
          >
            {pin === "builtin" ? "Built-in LED" : `GPIO ${pin}`}
          </button>
        ))}
      </div>
      {message && <p className="mt-6 text-slate-300">{message}</p>}
    </main>
  );
};

const App = () => {
  const { user, isLoading } = useContext(UserAuthContext);
  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 p-10 text-slate-100">
        Loading authentication...
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return (
    <PrivateRoute>
      <Controller />
    </PrivateRoute>
  );
};

export default App;
