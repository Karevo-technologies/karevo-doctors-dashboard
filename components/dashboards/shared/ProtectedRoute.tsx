"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";

// Redirects to the login page if no one is authenticated, and members away
// from admin-only pages.
export function ProtectedRoute({ children, adminOnly = false }: { children: ReactNode; adminOnly?: boolean }) {
  const { isAuthenticated, initializing, isOrgAdmin } = useAuth();
  const router = useRouter();
  const forbidden = adminOnly && isAuthenticated && !isOrgAdmin;

  useEffect(() => {
    // Wait for the saved session to be restored before redirecting.
    if (initializing) return;
    if (!isAuthenticated) router.replace("/auth/login");
    else if (forbidden) router.replace("/dashboards/organization");
  }, [initializing, isAuthenticated, forbidden, router]);

  if (!isAuthenticated || forbidden) {
    return <LoadingSpinner />;
  }

  return <>{children}</>;
}
