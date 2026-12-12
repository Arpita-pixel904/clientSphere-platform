"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { apiRequest } from "@/lib/apiClient";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "SALES_MANAGER" | "SALES_REP" | "MARKETING_USER" | "SUPPORT_USER";
  teamId: string;
}

interface AuthContextType {
  user: AuthUser;
  token: string | null;
  backendOnline: boolean;
  loginAsDemo: (email: string) => Promise<void>;
  logout: () => Promise<void>;
}

const FALLBACK_USER: AuthUser = {
  id: "usr-1",
  name: "Arpita Gupta",
  email: "arpita@clientsphere.io",
  role: "ADMIN",
  teamId: "team-west",
};

const AuthContext = createContext<AuthContextType>({
  user: FALLBACK_USER,
  token: null,
  backendOnline: false,
  loginAsDemo: async () => {},
  logout: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser>(FALLBACK_USER);
  const [token, setToken] = useState<string | null>(null);
  const [backendOnline, setBackendOnline] = useState(false);

  const loginAsDemo = async (email: string) => {
    try {
      const res = await apiRequest<{ token: string; user: AuthUser }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password: "Password@123" }),
      });
      localStorage.setItem("cs_token", res.token);
      setToken(res.token);
      setUser(res.user);
      setBackendOnline(true);
    } catch {
      // Offline fallback mode when backend server is not running
      setBackendOnline(false);
      setUser({
        id: "usr-offline",
        name: email.split("@")[0],
        email,
        role: email.includes("admin") ? "ADMIN" : "SALES_REP",
        teamId: "team-west",
      });
    }
  };

  const logout = async () => {
    try {
      if (token) {
        await apiRequest("/api/auth/logout", { method: "POST" });
      }
    } catch {
      // ignore network error on logout
    }
    localStorage.removeItem("cs_token");
    setToken(null);
  };

  useEffect(() => {
    const saved = localStorage.getItem("cs_token");
    if (saved) {
      setToken(saved);
      apiRequest<{ user: AuthUser }>("/api/auth/me")
        .then((res) => {
          setUser(res.user);
          setBackendOnline(true);
        })
        .catch(() => {
          loginAsDemo("admin@clientsphere.io");
        });
    } else {
      loginAsDemo("admin@clientsphere.io");
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, backendOnline, loginAsDemo, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);