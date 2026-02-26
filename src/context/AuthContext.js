import { createContext, useContext, useState } from "react";
import api from "../api/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("mru_user");
    return saved ? JSON.parse(saved) : null;
  });

  async function register(payload) {
    const res = await api.post("/api/users/register", payload);
    return res.data; // user object
  }

  async function login(payload) {
    // Your swagger shows 200 with empty body sometimes.
    // We will "verify" login by calling /api/users and matching user.
    await api.post("/api/users/login", payload);

    const usersRes = await api.get("/api/users");
    const users = usersRes.data || [];

    const found = users.find(
      (u) =>
        u.username === payload.usernameOrEmail ||
        u.email === payload.usernameOrEmail
    );

    if (!found) throw new Error("Login ok but user not found in /api/users");

    setUser(found);
    localStorage.setItem("mru_user", JSON.stringify(found));
    return found;
  }

  function logout() {
    setUser(null);
    localStorage.removeItem("mru_user");
  }

  return (
    <AuthContext.Provider value={{ user, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
