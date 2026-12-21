"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AuthActions, AuthShell, AuthTitle, FieldError, FormAlert, PillLink } from "@/components/auth/AuthShell";
import { newPasswordProblem, NewPasswordFields } from "@/components/auth/AuthInputs";
import { Button } from "@/components/common/Button";
import { LockArt } from "@/components/common/illustrations";
import { useAuth } from "@/context/AuthContext";
import { api, ApiError } from "@/lib/api";

/*
 * Opened from the reset email (/auth/reset-password#token=…). The token sits after
 * "#", which browsers never send to a server, and is wiped from the address bar on
 * arrival. Nothing is sent until a new password is submitted, so a mail scanner
 * opening the link can't use it up.
 */

type View = "loading" | "form" | "done" | "badLink";

export default function ResetPasswordPage() {
  const { isAuthenticated, logout } = useAuth();
  const [token, setToken] = useState("");
  const [view, setView] = useState<View>("loading");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Only the browser knows the part after "#". Another reset link opened in this
    // tab changes just that part, without a reload, so listen for it too.
    const readLink = () => {
      const next = new URLSearchParams(window.location.hash.slice(1)).get("token");
      if (!next) return false;
      window.history.replaceState(window.history.state, "", window.location.pathname);
      setToken(next);
      setPassword("");
      setConfirm("");
      setFieldError("");
      setSubmitError("");
      setView("form");
      return true;
    };
    // An effect that runs twice (React's development checks) finds the "#" already wiped.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the token exists only in the browser (after "#"), so it can only be read after mounting
    if (!readLink()) setView((v) => (v === "loading" ? "badLink" : v));
    window.addEventListener("hashchange", readLink);
    return () => window.removeEventListener("hashchange", readLink);
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFieldError("");
    setSubmitError("");
    const problem = newPasswordProblem(password, confirm);
    if (problem) return setFieldError(problem);

    setLoading(true);
    try {
      await api<void>("/org/auth/password/reset", { method: "POST", body: { token, newPassword: password }, noRetry: true });
      setPassword("");
      setConfirm("");
      setView("done");
      // Every session was ended, this one too: drop it locally as well.
      if (isAuthenticated) await logout();
    } catch (err) {
      if (err instanceof ApiError && err.fields?.token) setView("badLink");
      else if (err instanceof ApiError && err.fields?.newPassword) setFieldError(err.fields.newPassword);
      else setSubmitError(err instanceof ApiError ? err.display : "We couldn't save your new password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (view === "loading") return <AuthShell>{null}</AuthShell>;

  if (view === "done") {
    return (
      <AuthShell art={{ large: true, image: <LockArt />, title: "Your account is safe", text: "Your old password no longer works anywhere." }}>
        <AuthTitle title="Password changed" reason="You've been signed out on every device. Sign in with your new password." />
        <AuthActions>
          <PillLink href="/auth/login" variant="default">
            Sign in
          </PillLink>
        </AuthActions>
      </AuthShell>
    );
  }

  if (view === "badLink") {
    return (
      <AuthShell>
        <AuthTitle
          title="This link doesn't work any more"
          reason="Reset links work once, for 30 minutes, and only the newest one you asked for. Ask for a new link and use it from the latest email."
        />
        <AuthActions>
          <PillLink href="/auth/forgot-password" variant="default">
            Send me a new link
          </PillLink>
          <PillLink href="/auth/login">Back to sign in</PillLink>
        </AuthActions>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <AuthTitle title="Choose a new password" reason="At least 8 characters, and not one you use anywhere else. Saving it signs you out on every device." />
      <form onSubmit={handleSubmit} noValidate className="flex flex-1 flex-col">
        <FormAlert>{submitError}</FormAlert>
        <NewPasswordFields
          label="New password"
          password={password}
          confirm={confirm}
          onPasswordChange={(v) => {
            setPassword(v);
            setFieldError("");
          }}
          onConfirmChange={(v) => {
            setConfirm(v);
            setFieldError("");
          }}
          invalid={Boolean(fieldError)}
        />
        <FieldError>{fieldError}</FieldError>
        <AuthActions>
          <Button type="submit" size="lg" loading={loading}>
            {loading ? "Saving…" : "Save new password"}
          </Button>
        </AuthActions>
      </form>
    </AuthShell>
  );
}
