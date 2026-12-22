"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthActions, AuthShell, AuthTitle, FieldLabel, FormAlert, PillLink } from "@/components/auth/AuthShell";
import { PasswordInput } from "@/components/auth/AuthInputs";
import { SecondFactorInput, secondFactorReady } from "@/components/auth/BackupCodes";
import { BACKUP_SIGN_IN_KEY } from "@/components/dashboards/organization/AccountSecurity";
import { BackButton } from "@/components/common/kit";
import { Button } from "@/components/common/Button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/lib/api";

export default function LoginPage() {
  const { login, verifyTwoFactor } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  /** Set once the password is right and two-factor is on. */
  const [challenge, setChallenge] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [backup, setBackup] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return setError("Enter your work email and password.");

    setError("");
    setLoading(true);
    try {
      const twoFactor = await login(email.trim(), password);
      if (twoFactor) {
        setChallenge(twoFactor.challengeToken);
        setPassword("");
        setLoading(false);
        return;
      }
      router.replace("/dashboards/organization");
    } catch (err) {
      setError(
        err instanceof ApiError && err.status !== 401
          ? err.display
          : "That email and password don't match. Check them and try again.",
      );
      setLoading(false);
    }
  };

  const submitCode = async (value = code) => {
    if (!challenge) return;
    if (!secondFactorReady(value, backup)) return setError(backup ? "Enter one of your backup codes." : "Enter the 6-digit code from your authenticator app.");
    setError("");
    setLoading(true);
    try {
      const backupLeft = await verifyTwoFactor(challenge, value);
      if (backupLeft === undefined) return router.replace("/dashboards/organization");
      // A backup code: straight to moving two-factor to a new phone.
      sessionStorage.setItem(BACKUP_SIGN_IN_KEY, String(backupLeft));
      router.replace("/dashboards/organization/security");
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        // The 5 minutes ran out: start again from the password.
        setChallenge(null);
        setCode("");
        setError("That took too long. Please sign in again.");
      } else {
        setCode("");
        setError(err instanceof ApiError ? err.display : "Something went wrong. Please try again.");
      }
      setLoading(false);
    }
  };

  if (challenge) {
    return (
      <AuthShell>
        <div className="mb-8 short:mb-5">
          <BackButton
            onClick={() => {
              setChallenge(null);
              setCode("");
              setError("");
            }}
            label="Back"
          />
        </div>
        <AuthTitle
          title={backup ? "Enter a backup code" : "Enter your code"}
          reason={error ? undefined : backup ? "Use one of the backup codes you kept when you set up two-factor." : "Open your authenticator app and enter the 6-digit code for Karevo."}
        />
        <FormAlert>{error}</FormAlert>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void submitCode();
          }}
          noValidate
          className="flex flex-1 flex-col"
        >
          <div>
            <FieldLabel htmlFor="code">{backup ? "Backup code" : "Code"}</FieldLabel>
            <SecondFactorInput
              id="code"
              value={code}
              onChange={setCode}
              onComplete={(c) => void submitCode(c)}
              backup={backup}
              onBackupChange={(b) => {
                setBackup(b);
                setError("");
              }}
              disabled={loading}
              invalid={Boolean(error)}
            />
            {backup && (
              <p className="mt-3 text-13 text-ink-soft">
                No backup codes? Ask an admin at your organisation to reset two-factor for you. If you&apos;re the only admin, contact Karevo.
              </p>
            )}
          </div>
          <AuthActions>
            <Button type="submit" size="lg" loading={loading}>
              {loading ? "Checking…" : "Sign in"}
            </Button>
          </AuthActions>
        </form>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      {/* An error takes the reason's place, so the form doesn't grow. */}
      <AuthTitle title="Welcome back" reason={error ? undefined : "Sign in to your organisation's Karevo dashboard."} />
      <FormAlert>{error}</FormAlert>

      <form onSubmit={handleSubmit} noValidate className="flex flex-1 flex-col">
        <div className="space-y-5 short:space-y-3">
          <div>
            <FieldLabel htmlFor="email">Work email</FieldLabel>
            <Input
              id="email"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="you@organisation.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              aria-invalid={Boolean(error)}
            />
          </div>
          <div>
            <FieldLabel htmlFor="password">Password</FieldLabel>
            <PasswordInput
              id="password"
              name="password"
              show={showPassword}
              onToggle={() => setShowPassword((v) => !v)}
              autoComplete="current-password"
              placeholder="Your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              aria-invalid={Boolean(error)}
            />
            <Link
              href="/auth/forgot-password"
              className="mt-3 inline-block rounded text-14 font-semibold text-brand-700 hover:underline short:mt-2 dark:text-brand-300"
            >
              Forgot password?
            </Link>
          </div>
        </div>

        <AuthActions>
          <Button type="submit" size="lg" loading={loading}>
            {loading ? "Signing in…" : "Sign in"}
          </Button>
          <PillLink href="/auth/register">Register your organisation</PillLink>
        </AuthActions>
      </form>
    </AuthShell>
  );
}
