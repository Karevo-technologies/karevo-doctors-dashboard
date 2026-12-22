"use client";

import { useState, type FormEvent } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { SecurityCheckIcon } from "@hugeicons/core-free-icons";
import { useAuth } from "@/context/AuthContext";
import { CodeInput, PasswordInput } from "@/components/auth/AuthInputs";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { Alert, PageIntro, Panel } from "@/components/common/kit";
import { Label } from "@/components/ui/label";
import { api, ApiError } from "@/lib/api";

function errText(e: unknown) {
  return e instanceof ApiError ? e.display : "Something went wrong. Please try again.";
}

type Step = "idle" | "disable";

/**
 * Every staff member's own sign-in security: two-factor codes (D-39), which
 * every staff member must have (D-42). Setting it up is /auth/two-factor.
 */
export function AccountSecurity() {
  const { member, setMember } = useAuth();
  const [step, setStep] = useState<Step>("idle");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const reset = (next: Step) => {
    setStep(next);
    setPassword("");
    setCode("");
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

  const disable = (e: FormEvent) => {
    e.preventDefault();
    if (!password || !/^\d{6}$/.test(code)) return setError("Enter your password and the 6-digit code from your app.");
    void run(async () => {
      await api("/org/me/2fa/disable", { method: "POST", body: { password, code } });
      // Opens the setup page, for the new phone.
      if (member) setMember({ ...member, twoFactorEnabled: false });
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

      <Panel bodyClassName="">
        <div className="flex flex-wrap items-start gap-4 py-2">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300">
            <HugeiconsIcon icon={SecurityCheckIcon} size={22} />
          </span>
          <div className="min-w-0 flex-1 basis-56">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-17 font-semibold text-ink">Two-factor sign-in</h2>
              <Badge label="On" variant="approved" />
            </div>
            <p className="mt-1 text-14 text-ink-soft">
              When you sign in, we ask for your password and a code from your authenticator app, so someone who learns your password still can&apos;t
              get in. Karevo requires it for every staff member.
            </p>
          </div>
          {step === "idle" && (
            <Button variant="outline" onClick={() => reset("disable")}>
              Move to a new phone
            </Button>
          )}
        </div>

        {step === "disable" && (
          <form onSubmit={disable} noValidate className="mt-4 space-y-4 border-t border-cloud pt-5">
            <p className="text-14 text-ink-soft">
              Enter your password and a code from your current phone. You&apos;ll then scan a new code with your new phone before you can carry on.
            </p>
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
              <Button type="submit" loading={busy}>
                Continue
              </Button>
            </div>
          </form>
        )}
      </Panel>

      <p className="text-13 text-muted-foreground">
        Lost your phone? Ask an admin at your organisation to reset two-factor for you from Users. If you&apos;re the only admin, contact Karevo.
      </p>
    </div>
  );
}
