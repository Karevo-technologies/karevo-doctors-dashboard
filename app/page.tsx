"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AuthShell, AuthTitle, PillLink } from "@/components/auth/AuthShell";
import { useAuth } from "@/context/AuthContext";

/**
 * The front door, as in the users app: photos, then register or sign in.
 * Staff who are still signed in go straight to their dashboard.
 */
export default function WelcomePage() {
  const { isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isAuthenticated) router.replace("/dashboards/organization");
  }, [isAuthenticated, router]);

  return (
    <AuthShell
      hero={{
        title: "Patient records, run the secure way.",
        subtitle: "Karevo for hospitals, clinics, labs and pharmacies.",
      }}
    >
      <div className="hidden lg:block">
        <AuthTitle title="Karevo for organisations" reason="For hospitals, clinics, labs and pharmacies. Registering takes a few minutes, whenever it suits you." />
      </div>
      <div className="space-y-3">
        <PillLink href="/auth/register" variant="default">
          Register your organisation
        </PillLink>
        <PillLink href="/auth/login">I already have an account</PillLink>
      </div>
      <p className="mt-5 text-center text-12 leading-relaxed text-ink-soft">
        Invited by a colleague? Open the link in your invite instead.
      </p>
    </AuthShell>
  );
}
