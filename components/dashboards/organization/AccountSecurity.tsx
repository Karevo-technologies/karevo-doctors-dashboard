"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { KeyboardIcon, SecurityCheckIcon } from "@hugeicons/core-free-icons";
import { useAuth } from "@/context/AuthContext";
import { PasswordInput } from "@/components/auth/AuthInputs";
import { BackupCodeList, SecondFactorInput, secondFactorReady } from "@/components/auth/BackupCodes";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { Alert, PageIntro, Panel } from "@/components/common/kit";
import { Label } from "@/components/ui/label";
import { api, ApiError } from "@/lib/api";
import { useApi } from "@/lib/useApi";

/** Set by the sign-in page after a backup code was used, read once here. */
export const BACKUP_SIGN_IN_KEY = "karevo-backup-sign-in";

function errText(e: unknown) {
  return e instanceof ApiError ? e.display : "Something went wrong. Please try again.";
}

type Step = "idle" | "disable" | "new-codes";

/**
 * Every staff member's own sign-in security: two-factor codes (D-39), which
 * every staff member must have (D-42), and backup codes (D-43). Setting it up
 * is /auth/two-factor.
 */
export function AccountSecurity() {
  const { member, setMember } = useAuth();
  const status = useApi(useCallback(() => api<{ backupCodesLeft: number }>("/org/me/2fa"), []));
  const left = status.data?.backupCodesLeft;

  const [step, setStep] = useState<Step>("idle");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [code, setCode] = useState("");
  const [backup, setBackup] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [codes, setCodes] = useState<string[] | null>(null);
  // This page renders only on the client, after sign-in, so reading storage here is safe.
  const [signedInWithBackup] = useState(() => (typeof window === "undefined" ? null : sessionStorage.getItem(BACKUP_SIGN_IN_KEY)));
  useEffect(() => sessionStorage.removeItem(BACKUP_SIGN_IN_KEY), []);

  const reset = (next: Step) => {
    setStep(next);
    setPassword("");
    setCode("");
    setBackup(false);
    setError("");
  };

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

  const ready = () => {
    if (password && secondFactorReady(code, backup)) return true;
    setError(backup ? "Enter your password and a backup code." : "Enter your password and the 6-digit code from your app.");
    return false;
  };

  const disable = (e: FormEvent) => {
    e.preventDefault();
    if (!ready()) return;
    void run(async () => {
      await api("/org/me/2fa/disable", { method: "POST", body: { password, code } });
      // Opens the setup page, for the new phone.
      if (member) setMember({ ...member, twoFactorEnabled: false });
    });
  };

  const newCodes = (e: FormEvent) => {
    e.preventDefault();
    if (!ready()) return;
    void run(async () => {
      const res = await api<{ backupCodes: string[] }>("/org/me/2fa/backup-codes", { method: "POST", body: { password, code } });
      reset("idle");
      setCodes(res.backupCodes);
    });
  };

  const confirmFields = (
    <>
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
      <div className="space-y-1.5">
        <Label htmlFor="totp-code">{backup ? "Backup code" : "Code from your app"}</Label>
        <SecondFactorInput
          id="totp-code"
          value={code}
          onChange={setCode}
          onComplete={() => undefined}
          backup={backup}
          onBackupChange={setBackup}
          disabled={busy}
          invalid={!!error}
        />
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
    </>
  );

  return (
    <div className="max-w-2xl space-y-6">
      <PageIntro title="Account security" description="Keep your sign-in safe. Patient records are only as safe as the accounts that open them." />

      {signedInWithBackup !== null && !codes && (
        <Alert tone="brand">
          You signed in with a backup code, and have {signedInWithBackup} left. If you lost your phone, move two-factor to your new phone now. You&apos;ll get new
          backup codes when you do.
        </Alert>
      )}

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
          {step === "idle" && !codes && (
            <Button variant="outline" onClick={() => reset("disable")}>
              Move to a new phone
            </Button>
          )}
        </div>

        {step === "disable" && (
          <form onSubmit={disable} noValidate className="mt-4 space-y-4 border-t border-cloud pt-5">
            <p className="text-14 text-ink-soft">
              Enter your password and a code from your current phone, or a backup code if you lost it. You&apos;ll then scan a new code with your new phone before
              you can carry on.
            </p>
            {confirmFields}
          </form>
        )}
      </Panel>

      <Panel bodyClassName="">
        <div className="flex flex-wrap items-start gap-4 py-2">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300">
            <HugeiconsIcon icon={KeyboardIcon} size={22} />
          </span>
          <div className="min-w-0 flex-1 basis-56">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-17 font-semibold text-ink">Backup codes</h2>
              {left !== undefined && <Badge label={`${left} left`} variant={left === 0 ? "pending" : left <= 3 ? "pending" : "approved"} />}
            </div>
            <p className="mt-1 text-14 text-ink-soft">
              {left === 0
                ? "You have no backup codes. Create some, so a lost phone doesn't lock you out."
                : "One-time codes for signing in if you lose your phone. Creating new ones stops the old ones working."}
            </p>
          </div>
          {step === "idle" && !codes && (
            <Button variant={left === 0 ? "default" : "outline"} onClick={() => reset("new-codes")}>
              Create new codes
            </Button>
          )}
        </div>

        {step === "new-codes" && (
          <form onSubmit={newCodes} noValidate className="mt-4 space-y-4 border-t border-cloud pt-5">
            <p className="text-14 text-ink-soft">First, confirm it&apos;s you.</p>
            {confirmFields}
          </form>
        )}

        {codes && (
          <div className="mt-4 border-t border-cloud pt-5">
            <BackupCodeList
              codes={codes}
              doneLabel="Done"
              onDone={() => {
                setCodes(null);
                status.reload();
              }}
            />
          </div>
        )}
      </Panel>

      <p className="text-13 text-muted-foreground">
        Lost your phone and your backup codes? Ask an admin at your organisation to reset two-factor for you from Users. If you&apos;re the only admin, contact
        Karevo.
      </p>
    </div>
  );
}
