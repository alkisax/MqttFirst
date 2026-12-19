import LoginBackend from "./loginBackend/LoginBackend";
import { ApiUrl } from "../constants/constants";

const Login = () => {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 text-slate-100">
      <section className="w-full max-w-sm rounded-xl border border-slate-700 bg-slate-900 p-6 shadow-xl">
        <h1 className="mb-6 text-center text-2xl font-bold">
          ESP32 MQTT Controller
        </h1>
        <LoginBackend url={ApiUrl} />
      </section>
    </main>
  );
};

export default Login;
