"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon, KeyboardIcon } from "@hugeicons/core-free-icons";
import { api } from "@/lib/api";
import { useApi } from "@/lib/useApi";

const SECURITY_HREF = "/dashboards/organization/security";
const DISMISSED_KEY = "karevo-backup-reminder-hidden";
/** Below this many codes left, staff are reminded to make new ones. */
const LOW = 2;

/**
 * Backup codes are the way back in after a lost phone. Staff who have none
 * (everyone who turned on two-factor before D-43) or are running out see this
 * on every page until they make new ones. Hiding it lasts until the tab closes.
 */
export function BackupCodesReminder() {
  const pathname = usePathname();
  const onSecurity = pathname === SECURITY_HREF;
  // Fetched again on leaving Account security, so the reminder goes once codes are made there.
  const status = useApi(useCallback(() => (onSecurity ? Promise.resolve(null) : api<{ backupCodesLeft: number }>("/org/me/2fa")), [onSecurity]));
  const [hidden, setHidden] = useState(() => typeof window !== "undefined" && sessionStorage.getItem(DISMISSED_KEY) === "1");

  const left = status.data?.backupCodesLeft;
  if (onSecurity || hidden || left === undefined || left > LOW) return null;

  return (
    <div role="status" className="mb-5 flex items-start gap-3 rounded-2xl border border-brand-200 bg-brand-50 p-4 text-brand-950 sm:items-center dark:border-brand-800 dark:bg-brand-950 dark:text-brand-50">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-brand-700 dark:bg-brand-900 dark:text-brand-200">
        <HugeiconsIcon icon={KeyboardIcon} size={20} />
      </span>
      {/* On a phone the button sits under the text; on wider screens, beside it. */}
      <div className="flex min-w-0 flex-1 flex-col items-start gap-3 sm:flex-row sm:items-center">
        <p className="min-w-0 flex-1 text-14">
          {left === 0 ? (
            <>
              <strong className="font-semibold">You don&apos;t have any backup codes.</strong> If you lose your phone, they&apos;re how you sign in. It takes a minute.
            </>
          ) : (
            <>
              <strong className="font-semibold">
                You have {left} backup code{left === 1 ? "" : "s"} left.
              </strong>{" "}
              Make new ones before you run out.
            </>
          )}
        </p>
        <Link href={SECURITY_HREF} className="rounded-full bg-primary px-4 py-2 text-13 font-semibold whitespace-nowrap text-primary-foreground hover:opacity-90">
          Create backup codes
        </Link>
      </div>
      <button
        type="button"
        aria-label="Hide this reminder for now"
        className="-mt-1 -mr-1 grid size-9 shrink-0 place-items-center rounded-full text-brand-700 hover:bg-brand-100 sm:mt-0 dark:text-brand-200 dark:hover:bg-brand-900"
        onClick={() => {
          sessionStorage.setItem(DISMISSED_KEY, "1");
          setHidden(true);
        }}
      >
        <HugeiconsIcon icon={Cancel01Icon} size={16} />
      </button>
    </div>
  );
}
