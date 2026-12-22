"use client";

import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Copy01Icon, Download04Icon } from "@hugeicons/core-free-icons";
import { CodeInput } from "@/components/auth/AuthInputs";
import { Button } from "@/components/common/Button";
import { Input } from "@/components/ui/input";

/**
 * Backup codes, shown once after they're made (D-43). The person must say
 * they've kept them before carrying on.
 */
export function BackupCodeList({ codes, onDone, doneLabel = "Continue" }: { codes: string[]; onDone: () => void; doneLabel?: string }) {
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const text = `Karevo backup codes\nEach code works once, in place of a code from your authenticator app.\n\n${codes.join("\n")}\n`;

  return (
    <div className="space-y-5">
      <p className="text-14 text-ink-soft">
        If you lose your phone, sign in with one of these instead of a code from your app. Each works once. Keep them somewhere safe and private, such as a password
        manager. We won&apos;t show them again.
      </p>
      <ul aria-label="Backup codes" className="grid grid-cols-2 gap-2 rounded-2xl bg-muted p-4 font-mono text-15 tracking-wider text-foreground">
        {codes.map((c) => (
          <li key={c} className="select-all">
            {c}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(text);
              setCopied(true);
            } catch {
              /* clipboard blocked: the codes are still selectable */
            }
          }}
        >
          <HugeiconsIcon icon={Copy01Icon} size={16} />
          {copied ? "Copied" : "Copy"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
            const a = Object.assign(document.createElement("a"), { href: url, download: "karevo-backup-codes.txt" });
            a.click();
            URL.revokeObjectURL(url);
          }}
        >
          <HugeiconsIcon icon={Download04Icon} size={16} />
          Download
        </Button>
      </div>
      <label className="flex items-start gap-2.5 text-14 text-foreground">
        <input type="checkbox" checked={saved} onChange={(e) => setSaved(e.target.checked)} className="mt-0.5 size-4 accent-brand-600" />
        I&apos;ve kept these codes somewhere safe
      </label>
      <Button type="button" size="lg" className="w-full" disabled={!saved} onClick={onDone}>
        {doneLabel}
      </Button>
    </div>
  );
}

/**
 * A code from the authenticator app, or, after "Use a backup code", one of
 * the backup codes. Both go to the API as `code`.
 */
export function SecondFactorInput({
  id,
  value,
  onChange,
  onComplete,
  backup,
  onBackupChange,
  disabled,
  invalid,
}: {
  id: string;
  value: string;
  onChange: (code: string) => void;
  /** Called when 6 app digits are in, to send without a click */
  onComplete: (code: string) => void;
  backup: boolean;
  onBackupChange: (backup: boolean) => void;
  disabled?: boolean;
  invalid?: boolean;
}) {
  return (
    <div className="space-y-2">
      {backup ? (
        <Input
          id={id}
          autoFocus
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder="XXXXX-XXXXX"
          maxLength={13}
          value={value}
          disabled={disabled}
          aria-invalid={invalid}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          className="h-16 text-center font-mono text-[22px] font-semibold tracking-[0.2em] placeholder:text-ink-soft/30"
        />
      ) : (
        <CodeInput id={id} value={value} onChange={onChange} onComplete={onComplete} disabled={disabled} invalid={invalid} />
      )}
      <button
        type="button"
        onClick={() => {
          onChange("");
          onBackupChange(!backup);
        }}
        className="text-13 font-semibold text-brand-700 hover:underline dark:text-brand-300"
      >
        {backup ? "Use a code from my app" : "Lost your phone? Use a backup code"}
      </button>
    </div>
  );
}

/** Whether what's typed can be sent: 6 app digits, or a backup code's 10 characters. */
export function secondFactorReady(code: string, backup: boolean): boolean {
  return backup ? code.replace(/[\s-]/g, "").length === 10 : /^\d{6}$/.test(code);
}
