"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";

// Redirects to the login page if no one is authenticated, to two-factor setup
// until it's on (required for all staff, D-42), and members away from
// admin-only pages.
export function ProtectedRoute({ children, adminOnly = false }: { children: ReactNode; adminOnly?: boolean }) {
  const { isAuthenticated, initializing, isOrgAdmin, member } = useAuth();
  const router = useRouter();
  const forbidden = adminOnly && isAuthenticated && !isOrgAdmin;
  const needsTwoFactor = isAuthenticated && !member?.twoFactorEnabled;

  useEffect(() => {
    // Wait for the saved session to be restored before redirecting.
    if (initializing) return;
    if (!isAuthenticated) router.replace("/auth/login");
    else if (needsTwoFactor) router.replace("/auth/two-factor");
    else if (forbidden) router.replace("/dashboards/organization");
  }, [initializing, isAuthenticated, needsTwoFactor, forbidden, router]);

  if (!isAuthenticated || needsTwoFactor || forbidden) {
    return <LoadingSpinner />;
  }

  return <>{children}</>;
}
