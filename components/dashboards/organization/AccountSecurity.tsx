"use client";

import { useState, type FormEvent } from "react";
import { QRCodeSVG } from "qrcode.react";
import { HugeiconsIcon } from "@hugeicons/react";
import { SecurityCheckIcon, SquareLock02Icon } from "@hugeicons/core-free-icons";
import { useAuth } from "@/context/AuthContext";
import { CodeInput, PasswordInput } from "@/components/auth/AuthInputs";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { Alert, PageIntro, Panel } from "@/components/common/kit";
import { Label } from "@/components/ui/label";
import { api, ApiError, type OrgTwoFactorSetup } from "@/lib/api";

function errText(e: unknown) {
  return e instanceof ApiError ? e.display : "Something went wrong. Please try again.";
}

type Step = "idle" | "password" | "scan" | "disable";

/** Every staff member's own sign-in security: two-factor codes (D-39). */
export function AccountSecurity() {
  const { member, setMember } = useAuth();
  const enabled = !!member?.twoFactorEnabled;

  const [step, setStep] = useState<Step>("idle");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [code, setCode] = useState("");
  const [setup, setSetup] = useState<OrgTwoFactorSetup | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState("");

  const reset = (next: Step) => {
    setStep(next);
    setPassword("");
    setCode("");
    setSetup(null);
    setError("");
  };

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try {
      await fn();
    } catch (e) {
      setError(errText(e));
    } finally {
      setBusy(false);
    }
  };

  const startSetup = (e: FormEvent) => {
    e.preventDefault();
    if (!password) return setError("Enter your password.");
    void run(async () => {
      setSetup(await api<OrgTwoFactorSetup>("/org/me/2fa/setup", { method: "POST", body: { password } }));
      setPassword("");
      setStep("scan");
    });
  };

  const confirm = (value = code) => {
    if (!/^\d{6}$/.test(value)) return setError("Enter the 6-digit code from your app.");
    void run(async () => {
      await api("/org/me/2fa/confirm", { method: "POST", body: { code: value } });
      if (member) setMember({ ...member, twoFactorEnabled: true });
      reset("idle");
      setDone("Two-factor sign-in is on. Next time you sign in, we'll ask for a code from your app.");
    });
  };

  const disable = (e: FormEvent) => {
    e.preventDefault();
    if (!password || !/^\d{6}$/.test(code)) return setError("Enter your password and the 6-digit code from your app.");
    void run(async () => {
      await api("/org/me/2fa/disable", { method: "POST", body: { password, code } });
      if (member) setMember({ ...member, twoFactorEnabled: false });
      reset("idle");
      setDone("Two-factor sign-in is off. You'll sign in with your password only.");
    });
  };

  const passwordField = (
    <div className="space-y-1.5">
      <Label htmlFor="current-password">Your password</Label>
      <PasswordInput
        id="current-password"
        show={showPassword}
        onToggle={() => setShowPassword((v) => !v)}
        autoComplete="current-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        disabled={busy}
      />
    </div>
  );

  return (
    <div className="max-w-2xl space-y-6">
      <PageIntro title="Account security" description="Keep your sign-in safe. Patient records are only as safe as the accounts that open them." />

      {done && <Alert tone="brand">{done}</Alert>}

      <Panel bodyClassName="">
        <div className="flex flex-wrap items-start gap-4 py-2">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300">
            <HugeiconsIcon icon={enabled ? SecurityCheckIcon : SquareLock02Icon} size={22} />
          </span>
          <div className="min-w-0 flex-1 basis-56">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-17 font-semibold text-ink">Two-factor sign-in</h2>
              <Badge label={enabled ? "On" : "Off"} variant={enabled ? "approved" : "neutral"} />
            </div>
            <p className="mt-1 text-14 text-ink-soft">
              {enabled
                ? "When you sign in, we ask for your password and a code from your authenticator app. Someone who learns your password still can't get in."
                : "Ask for a code from an authenticator app (like Google Authenticator or Microsoft Authenticator) as well as your password when you sign in."}
            </p>
          </div>
          {step === "idle" && (
            <Button
              variant={enabled ? "outline" : "default"}
              onClick={() => {
                setDone("");
                reset(enabled ? "disable" : "password");
              }}
            >
              {enabled ? "Turn off" : "Turn on"}
            </Button>
          )}
        </div>

        {step === "password" && (
          <form onSubmit={startSetup} noValidate className="mt-4 space-y-4 border-t border-cloud pt-5">
            <p className="text-14 text-ink-soft">First, confirm it&apos;s you.</p>
            {passwordField}
            <Alert>{error}</Alert>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => reset("idle")}>
                Cancel
              </Button>
              <Button type="submit" loading={busy}>
                Continue
              </Button>
            </div>
          </form>
        )}

        {step === "scan" && setup && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              confirm();
            }}
            noValidate
            className="mt-4 space-y-5 border-t border-cloud pt-5"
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
              <div className="min-w-0 flex-1 basis-48 space-y-1">
                <p className="text-xs text-muted-foreground">Key</p>
                <code className="block break-all rounded-xl bg-muted px-3 py-2 text-13 tracking-wider text-foreground select-all">
                  {setup.secret.replace(/(.{4})/g, "$1 ").trim()}
                </code>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="totp-code">Code from your app</Label>
              <CodeInput id="totp-code" value={code} onChange={setCode} onComplete={(c) => confirm(c)} disabled={busy} invalid={!!error} />
            </div>
            <Alert>{error}</Alert>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => reset("idle")}>
                Cancel
              </Button>
              <Button type="submit" loading={busy}>
                Turn on
              </Button>
            </div>
          </form>
        )}

        {step === "disable" && (
          <form onSubmit={disable} noValidate className="mt-4 space-y-4 border-t border-cloud pt-5">
            <p className="text-14 text-ink-soft">To turn it off, enter your password and a code from your app.</p>
            {passwordField}
            <div className="space-y-1.5">
              <Label htmlFor="totp-code">Code from your app</Label>
              <CodeInput id="totp-code" value={code} onChange={setCode} onComplete={() => undefined} disabled={busy} invalid={!!error} />
            </div>
            <Alert>{error}</Alert>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => reset("idle")}>
                Cancel
              </Button>
              <Button type="submit" variant="destructive" loading={busy}>
                Turn off
              </Button>
            </div>
          </form>
        )}
      </Panel>

      <p className="text-13 text-muted-foreground">
        Lost your phone? Ask an admin at your organisation to reset two-factor for you from Users.
      </p>
    </div>
  );
}
