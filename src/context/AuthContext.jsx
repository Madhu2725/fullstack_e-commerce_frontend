import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("luma_token");
    if (!token) {
      setLoading(false);
      return;
    }
    api.get("/auth/profile")
      .then(({ data }) => setUser(data.user))
      .catch(() => {
        localStorage.removeItem("luma_token");
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  async function signIn(credentials) {
    const { data } = await api.post("/auth/login", credentials);
    localStorage.setItem("luma_token", data.token);
    setUser(data.user);
    navigate(data.user.role === "admin" ? "/admin" : "/");
  }

  async function signUp(details) {
    const { data } = await api.post("/auth/register", details);
    localStorage.setItem("luma_token", data.token);
    setUser(data.user);
    navigate("/");
  }

  function signOut() {
    localStorage.removeItem("luma_token");
    setUser(null);
    navigate("/");
  }

  const value = useMemo(() => ({ user, loading, signIn, signUp, signOut }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
