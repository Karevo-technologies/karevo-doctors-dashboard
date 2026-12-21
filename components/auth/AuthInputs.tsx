"use client";

import { useEffect, useState, type ComponentProps } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { EyeIcon, EyeOffIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { FieldLabel } from "@/components/auth/AuthShell";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { inboxUrl } from "@/lib/webmail";

/*
 * Inputs shared by the sign-up, sign-in and invite screens, as in the users app.
 */

/** A password with a show/hide toggle. */
export function PasswordInput({ show, onToggle, ...props }: ComponentProps<typeof Input> & { show: boolean; onToggle: () => void }) {
  return (
    <div className="relative">
      <Input {...props} type={show ? "text" : "password"} className="pr-14" />
      <button
        type="button"
        onClick={onToggle}
        className="absolute top-1/2 right-2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-card text-ink-soft transition-colors hover:text-ink"
        aria-label={show ? "Hide password" : "Show password"}
      >
        <HugeiconsIcon icon={show ? EyeOffIcon : EyeIcon} size={18} />
      </button>
    </div>
  );
}

/**
 * The 6-digit code from an email. One field rather than six boxes, so pasting
 * ("123 456" too) and phones' one-time-code autofill just work. Calls
 * `onComplete` when the sixth digit lands.
 */
export function CodeInput({
  id,
  value,
  onChange,
  onComplete,
  disabled,
  invalid,
}: {
  id: string;
  value: string;
  onChange: (code: string) => void;
  onComplete: (code: string) => void;
  disabled?: boolean;
  invalid?: boolean;
}) {
  return (
    <Input
      id={id}
      inputMode="numeric"
      autoComplete="one-time-code"
      autoFocus
      placeholder="000000"
      value={value}
      disabled={disabled}
      aria-invalid={invalid}
      onChange={(e) => {
        const code = e.target.value.replace(/\D/g, "").slice(0, 6);
        onChange(code);
        if (code.length === 6 && code !== value) onComplete(code);
      }}
      className="h-16 pl-[0.6em] text-center font-mono text-[28px] font-semibold tracking-[0.6em] placeholder:text-ink-soft/30 sm:text-[28px]"
    />
  );
}

/**
 * "Send a new code", counting down while the last one is fresh (the API allows
 * one a minute). `onResend` reports its own errors and returns whether the code
 * went out.
 */
export function ResendButton({
  onResend,
  seconds = 60,
  label = "Send a new code",
}: {
  onResend: () => Promise<boolean>;
  seconds?: number;
  label?: string;
}) {
  const [left, setLeft] = useState(seconds);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (left <= 0) return;
    const timer = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [left]);

  const resend = async () => {
    setSending(true);
    try {
      if (await onResend()) setLeft(seconds);
    } finally {
      setSending(false);
    }
  };

  return (
    <button
      type="button"
      onClick={resend}
      disabled={left > 0 || sending}
      className="text-14 font-semibold text-brand-700 disabled:font-medium disabled:text-ink-soft dark:text-brand-300"
    >
      {sending ? "Sending…" : left > 0 ? `${label} in ${left}s` : label}
    </button>
  );
}

/** Opens the person's inbox in a new tab, so the code screen stays open. Nothing for providers we don't know. */
export function OpenEmailLink({ email }: { email: string }) {
  const url = inboxUrl(email);
  if (!url) return null;
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className={cn(buttonVariants({ variant: "secondary", size: "lg" }), "w-full short:h-11")}>
      Open email
    </a>
  );
}

function strengthOf(password: string) {
  return [password.length >= 8, /[a-z]/.test(password) && /[A-Z]/.test(password), /\d/.test(password), /[^a-zA-Z\d]/.test(password)].filter(Boolean).length;
}

const STRENGTH = [
  { label: "Too weak", bar: "bg-danger" },
  { label: "Weak", bar: "bg-danger" },
  { label: "Fair", bar: "bg-warning" },
  { label: "Good", bar: "bg-success" },
  { label: "Strong", bar: "bg-success" },
];

/** Why a new password can't be used, or "" when it can. */
export function newPasswordProblem(password: string, confirm: string) {
  if (password.length < 8) return "Your password needs at least 8 characters.";
  if (password !== confirm) return "The two passwords don't match.";
  return "";
}

/** A new password typed twice, with a show/hide toggle and a strength meter. */
export function NewPasswordFields({
  label = "Password",
  password,
  confirm,
  onPasswordChange,
  onConfirmChange,
  invalid,
  autoFocus = false,
}: {
  label?: string;
  password: string;
  confirm: string;
  onPasswordChange: (value: string) => void;
  onConfirmChange: (value: string) => void;
  invalid?: boolean;
  autoFocus?: boolean;
}) {
  const [show, setShow] = useState(false);
  const strength = strengthOf(password);

  return (
    <div className="space-y-5 short:space-y-3">
      <div>
        <FieldLabel htmlFor="password">{label}</FieldLabel>
        <PasswordInput
          id="password"
          show={show}
          onToggle={() => setShow((v) => !v)}
          autoFocus={autoFocus}
          autoComplete="new-password"
          maxLength={128}
          value={password}
          onChange={(e) => onPasswordChange(e.target.value)}
          aria-invalid={invalid}
        />
        {password && (
          <div className="mt-3 flex items-center gap-3">
            <div className="flex flex-1 gap-1.5">
              {[0, 1, 2, 3].map((i) => (
                <span key={i} className={`h-1.5 flex-1 rounded-full ${i < strength ? STRENGTH[strength].bar : "bg-cloud"}`} />
              ))}
            </div>
            <span className="w-16 text-right text-13 text-ink-soft">{STRENGTH[strength].label}</span>
          </div>
        )}
      </div>

      <div>
        <FieldLabel htmlFor="confirmPassword">Type it again</FieldLabel>
        <Input
          id="confirmPassword"
          type={show ? "text" : "password"}
          autoComplete="new-password"
          maxLength={128}
          value={confirm}
          onChange={(e) => onConfirmChange(e.target.value)}
          aria-invalid={invalid}
        />
        {password && confirm === password && (
          <p className="mt-2 flex items-center gap-1.5 text-13 text-success">
            <HugeiconsIcon icon={Tick02Icon} size={16} />
            Passwords match
          </p>
        )}
      </div>
    </div>
  );
}
