"use client";

import { Suspense, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthActions, AuthShell, AuthTitle, FieldLabel, FormAlert, PillLink } from "@/components/auth/AuthShell";
import { newPasswordProblem, NewPasswordFields } from "@/components/auth/AuthInputs";
import { Button } from "@/components/common/Button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";
import { api, ApiError, type OrgAuthResponse } from "@/lib/api";

function AcceptInviteForm() {
  const token = useSearchParams().get("token") ?? "";
  const { startSession } = useAuth();
  const router = useRouter();
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return setError("Enter your full name.");
    const problem = newPasswordProblem(password, confirm);
    if (problem) return setError(problem);
    setError("");
    setLoading(true);
    try {
      const res = await api<OrgAuthResponse>("/org/auth/invite/accept", {
        method: "POST",
        body: { token, name: name.trim(), password },
        noRetry: true,
      });
      startSession(res);
      router.replace("/dashboards/organization");
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.status === 401 || err.status === 404 || err.status === 410
            ? "This invite link has expired or was already used. Ask your organisation's admin to send a new one."
            : err.display
          : "Something went wrong. Please try again.",
      );
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <>
        <AuthTitle
          title="Open your invite link"
          reason="This page needs the full link from your email or message. Ask your organisation's admin to send it again."
        />
        <AuthActions>
          <PillLink href="/auth/login">Go to sign in</PillLink>
        </AuthActions>
      </>
    );
  }

  return (
    <>
      <AuthTitle title="Join your organisation" reason={error ? undefined : "Set your name and a password to finish setting up your account."} />
      <FormAlert>{error}</FormAlert>
      <form onSubmit={submit} noValidate className="flex flex-1 flex-col">
        <div className="space-y-5 short:space-y-3">
          <div>
            <FieldLabel htmlFor="name">Your full name</FieldLabel>
            <Input id="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Dr. Ada Obi" />
          </div>
          <NewPasswordFields password={password} confirm={confirm} onPasswordChange={setPassword} onConfirmChange={setConfirm} invalid={Boolean(error)} />
        </div>
        <AuthActions>
          <Button type="submit" size="lg" loading={loading}>
            {loading ? "Creating your account…" : "Create account"}
          </Button>
        </AuthActions>
      </form>
    </>
  );
}

export default function AcceptInvitePage() {
  return (
    <AuthShell>
      <Suspense fallback={null}>
        <AcceptInviteForm />
      </Suspense>
    </AuthShell>
  );
}
