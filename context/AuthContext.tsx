"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { mockOrg, type OrgAccount } from "@/mock/orgData";

export type UserRole = "organization" | "admin";

interface AuthContextValue {
  role: UserRole;
  org: OrgAccount | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => boolean;
  logout: () => void;
  switchRole: (role: UserRole) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// Holds the signed-in identity and active view (organization or admin) across the app
export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [role, setRole] = useState<UserRole>("organization");

  const login = (email: string, password: string) => {
    // Mock login — accept any non-empty input. Replace with a real API call later.
    if (email && password) {
      setRole("organization");
      setIsAuthenticated(true);
      return true;
    }
    return false;
  };

  const logout = () => {
    setIsAuthenticated(false);
    setRole("organization");
  };

  const switchRole = (nextRole: UserRole) => {
    setRole(nextRole);
  };

  return (
    <AuthContext.Provider
      value={{
        role,
        org: isAuthenticated ? mockOrg : null,
        isAuthenticated,
        login,
        logout,
        switchRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
