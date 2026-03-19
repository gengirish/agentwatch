"use client";
import { useState, useEffect } from "react";

export interface AuthUser {
  email: string;
  role: string;
  token: string;
}

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("agentwatch_token");
    const email = localStorage.getItem("agentwatch_email");
    const role = localStorage.getItem("agentwatch_role") || "member";
    if (token && email) {
      setUser({ email, role, token });
    }
  }, []);

  const login = (email: string, _password: string) => {
    const token = `mock_${Date.now()}`;
    localStorage.setItem("agentwatch_token", token);
    localStorage.setItem("agentwatch_email", email);
    localStorage.setItem("agentwatch_role", "admin");
    setUser({ email, role: "admin", token });
    return true;
  };

  const logout = () => {
    localStorage.removeItem("agentwatch_token");
    localStorage.removeItem("agentwatch_email");
    localStorage.removeItem("agentwatch_role");
    setUser(null);
  };

  return { user, login, logout, isAuthenticated: !!user };
}
