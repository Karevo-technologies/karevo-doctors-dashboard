"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AuthActions, AuthShell, AuthTitle, FieldLabel, FormAlert, PillLink } from "@/components/auth/AuthShell";
import { PasswordInput } from "@/components/auth/AuthInputs";
import { Button } from "@/components/common/Button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/lib/api";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return setError("Enter your work email and password.");

    setError("");
    setLoading(true);
    try {
      await login(email.trim(), password);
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
            <p className="mt-3 text-13 leading-relaxed text-ink-soft short:mt-2">
              Forgot it? Ask an admin at your organisation to remove you and invite you again.
            </p>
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
