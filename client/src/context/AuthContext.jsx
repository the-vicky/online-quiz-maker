import { createContext, useContext, useEffect, useState } from "react";
import api from "../api";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (localStorage.getItem("quiz_token")) {
      api.get("/auth/me").then((r) => setUser(r.data.user))
        .catch(() => localStorage.removeItem("quiz_token"))
        .finally(() => setLoading(false));
    } else setLoading(false);
  }, []);

  const login = async (path, data) => {
    const { data: result } = await api.post(`/auth/${path}`, data);
    localStorage.setItem("quiz_token", result.token);
    setUser(result.user);
    return result.user;
  };
  const logout = () => { localStorage.removeItem("quiz_token"); setUser(null); };
  return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>;
}