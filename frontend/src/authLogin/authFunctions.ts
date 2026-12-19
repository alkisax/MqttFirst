import axios from "axios";
import { ApiUrl } from "../constants/constants";

export const TOKEN_KEY = "token";
const USER_KEY = "authUser";

// Διαβάζει το token σε κάθε request, ώστε να χρησιμοποιείται πάντα η τρέχουσα session.
export const authApi = axios.create({ baseURL: ApiUrl });

authApi.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);

  if (token) {
    config.headers.set("Authorization", `Bearer ${token}`);
  }

  return config;
});

// Ένα 401 σημαίνει ότι το JWT δεν είναι πλέον αποδεκτό από το backend.
// Το event επιτρέπει στο Context να ενημερώσει το UI χωρίς κυκλικό import.
authApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      clearSession();
      window.dispatchEvent(new Event("auth-expired"));
    }

    return Promise.reject(error);
  },
);

export const clearSession = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};
