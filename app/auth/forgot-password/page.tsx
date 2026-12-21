"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AuthActions, AuthShell, AuthTitle, FieldError, FieldLabel, PillLink } from "@/components/auth/AuthShell";
import { OpenEmailLink, ResendButton } from "@/components/auth/AuthInputs";
import { Button } from "@/components/common/Button";
import { MailArt } from "@/components/common/illustrations";
import { BackButton } from "@/components/common/kit";
import { Input } from "@/components/ui/input";
import { api, ApiError } from "@/lib/api";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/*
 * "Forgot password?" for organisation staff, as in the users app. The API answers
 * the same way whether or not the address has an account, so the confirmation can
 * only say "if there's an account". The emailed link opens /auth/reset-password.
 */
export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const send = async (address: string): Promise<boolean> => {
    try {
      await api<void>("/org/auth/password/forgot", { method: "POST", body: { email: address }, noRetry: true });
      setError("");
      return true;
    } catch (err) {
      setError(err instanceof ApiError ? err.display : "We couldn't send the email. Please try again.");
      return false;
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const address = email.trim().toLowerCase();
    if (!address) return setError("Enter your work email.");
    if (!EMAIL_RE.test(address)) return setError("That doesn't look like an email address.");
    setLoading(true);
    if (await send(address)) setSentTo(address);
    setLoading(false);
  };

  if (sentTo) {
    return (
      <AuthShell
        art={{ image: <MailArt />, title: "Keep the link to yourself", text: "Anyone who opens it can change your password. We'll never ask you to forward it." }}
      >
        <AuthTitle
          title="Check your email"
          reason={`If there's an organisation account for ${sentTo}, we've sent it a link to reset the password. The link works once, for 30 minutes.`}
        />
        <p className="text-14 leading-relaxed text-ink-soft">
          Can&apos;t find it? Check your spam folder. If you were invited but haven&apos;t joined yet, open your invite email instead.
        </p>
        <FieldError>{error}</FieldError>
        <div className="mt-4">
          <ResendButton label="Send the link again" onResend={() => send(sentTo)} />
        </div>
        <AuthActions>
          <PillLink href="/auth/login" variant="default">
            Back to sign in
          </PillLink>
          <OpenEmailLink email={sentTo} />
          <button
            type="button"
            onClick={() => {
              setSentTo(null);
              setError("");
            }}
            className="flex h-14 w-full items-center justify-center rounded-full text-16 font-semibold text-brand-700 dark:text-brand-300"
          >
            Use a different email
          </button>
        </AuthActions>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <div className="mb-8 short:mb-5">
        <BackButton onClick={() => router.push("/auth/login")} label="Back to sign in" />
      </div>
      <AuthTitle title="Reset your password" reason="Enter your work email, and we'll send you a link to choose a new password." />
      <form onSubmit={handleSubmit} noValidate className="flex flex-1 flex-col">
        <div>
          <FieldLabel htmlFor="email">Work email</FieldLabel>
          <Input
            id="email"
            type="email"
            autoFocus
            autoComplete="email"
            placeholder="you@organisation.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading}
            aria-invalid={Boolean(error)}
          />
          {error ? (
            <FieldError>{error}</FieldError>
          ) : (
            <p className="mt-2 text-13 text-ink-soft">Use the email you sign in with. This may not be your organisation&apos;s contact email.</p>
          )}
        </div>
        <AuthActions>
          <Button type="submit" size="lg" loading={loading}>
            {loading ? "Sending…" : "Send reset link"}
          </Button>
        </AuthActions>
      </form>
    </AuthShell>
  );
}
