"use client";

import { useState, type FormEvent } from "react";
import { QRCodeSVG } from "qrcode.react";
import { CodeInput, PasswordInput } from "@/components/auth/AuthInputs";
import { FieldLabel, FormAlert } from "@/components/auth/AuthShell";
import { BackupCodeList } from "@/components/auth/BackupCodes";
import { Button } from "@/components/common/Button";
import { api, ApiError, type OrgTwoFactorSetup } from "@/lib/api";

const errText = (e: unknown) => (e instanceof ApiError ? e.display : "Something went wrong. Please try again.");

/**
 * Turns on authenticator codes: the password, then a QR code to scan, then
 * the first code from the app. Required for all staff (D-42).
 */
export function TwoFactorSetup({ onDone }: { onDone: () => void }) {
  const [setup, setSetup] = useState<OrgTwoFactorSetup | null>(null);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [backupCodes, setBackupCodes] = useState<string[] | null>(null);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try {
      await fn();
    } catch (e) {
      setError(errText(e));
      setCode("");
    } finally {
      setBusy(false);
    }
  };

  const start = (e: FormEvent) => {
    e.preventDefault();
    if (!password) return setError("Enter your password.");
    void run(async () => {
      setSetup(await api<OrgTwoFactorSetup>("/org/me/2fa/setup", { method: "POST", body: { password } }));
      setPassword("");
    });
  };

  const confirm = (value = code) => {
    if (!/^\d{6}$/.test(value)) return setError("Enter the 6-digit code from your app.");
    void run(async () => {
      const res = await api<{ backupCodes: string[] }>("/org/me/2fa/confirm", { method: "POST", body: { code: value } });
      setBackupCodes(res.backupCodes);
    });
  };

  if (backupCodes) {
    return (
      <div className="space-y-4">
        <p className="text-15 font-semibold text-ink">Two-factor sign-in is on. Now keep your backup codes.</p>
        <BackupCodeList codes={backupCodes} onDone={onDone} />
      </div>
    );
  }

  if (!setup) {
    return (
      <form onSubmit={start} noValidate className="space-y-5">
        <p className="text-15 text-ink-soft">
          You&apos;ll need an authenticator app on your phone, such as Google Authenticator or Microsoft Authenticator. First, confirm it&apos;s you.
        </p>
        <FormAlert>{error}</FormAlert>
        <div>
          <FieldLabel htmlFor="current-password">Your password</FieldLabel>
          <PasswordInput
            id="current-password"
            show={showPassword}
            onToggle={() => setShowPassword((v) => !v)}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={busy}
            aria-invalid={Boolean(error)}
          />
        </div>
        <Button type="submit" size="lg" className="w-full" loading={busy}>
          Continue
        </Button>
      </form>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        confirm();
      }}
      noValidate
      className="space-y-5"
    >
      <ol className="list-decimal space-y-1 pl-5 text-14 text-ink-soft">
        <li>Open your authenticator app and add an account.</li>
        <li>Scan this code, or type the key below.</li>
        <li>Enter the 6-digit code the app shows.</li>
      </ol>
      <div className="flex flex-wrap items-center gap-5">
        {/* Always on white, so phones can read it in dark mode too. */}
        <div className="rounded-2xl bg-white p-3">
          <QRCodeSVG value={setup.setupUri} size={168} />
        </div>
        <div className="min-w-0 flex-1 basis-40 space-y-1">
          <p className="text-xs text-muted-foreground">Key</p>
          <code className="block break-all rounded-xl bg-muted px-3 py-2 text-13 tracking-wider text-foreground select-all">
            {setup.secret.replace(/(.{4})/g, "$1 ").trim()}
          </code>
        </div>
      </div>
      <FormAlert>{error}</FormAlert>
      <div>
        <FieldLabel htmlFor="totp-code">Code from your app</FieldLabel>
        <CodeInput id="totp-code" value={code} onChange={setCode} onComplete={(c) => confirm(c)} disabled={busy} invalid={Boolean(error)} />
      </div>
      <Button type="submit" size="lg" className="w-full" loading={busy}>
        Turn on and continue
      </Button>
    </form>
  );
}
