"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AuthShell, AuthTitle } from "@/components/auth/AuthShell";
import { TwoFactorSetup } from "@/components/auth/TwoFactorSetup";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { useAuth } from "@/context/AuthContext";

/**
 * Every staff member sets up two-factor sign-in before they can use the
 * dashboard (D-42). The API refuses everything else until they do.
 */
export default function TwoFactorRequiredPage() {
  const { isAuthenticated, initializing, member, setMember, logout } = useAuth();
  const router = useRouter();
  const enabled = !!member?.twoFactorEnabled;

  useEffect(() => {
    if (initializing) return;
    if (!isAuthenticated) router.replace("/auth/login");
    else if (enabled) router.replace("/dashboards/organization");
  }, [initializing, isAuthenticated, enabled, router]);

  if (!isAuthenticated || enabled || !member) return <LoadingSpinner />;

  return (
    <AuthShell>
      <AuthTitle
        title="Set up two-factor sign-in"
        reason="Karevo asks every staff member for a code from their phone as well as their password, because your account opens patient records."
      />
      <TwoFactorSetup onDone={() => setMember({ ...member, twoFactorEnabled: true })} />
      <p className="mt-8 text-13 text-ink-soft">
        Signed in as {member.email}.{" "}
        <button
          type="button"
          onClick={async () => {
            await logout();
            router.replace("/auth/login");
          }}
          className="font-semibold text-brand-700 hover:underline dark:text-brand-300"
        >
          Sign out
        </button>
      </p>
    </AuthShell>
  );
}
