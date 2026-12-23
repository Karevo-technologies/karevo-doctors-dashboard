"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/common/Button";
import { Alert } from "@/components/common/kit";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/context/AuthContext";
import { api, ApiError, type LegalVersion } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { formatDateOnly } from "@/utils/formatDate";

const NAME = { terms: "Terms of Service", privacy: "Privacy Policy" } as const;

/**
 * When Karevo publishes a new Terms of Service or Privacy Policy for
 * organisations, staff are asked to accept it before carrying on. It can't be
 * dismissed: the only other way out is signing out.
 */
export function TermsPrompt() {
  const router = useRouter();
  const { logout } = useAuth();
  const status = useApi(useCallback(() => api<LegalVersion[]>("/org/legal"), []));
  const [accepted, setAccepted] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const pending = (status.data ?? []).filter((v) => !v.acceptedAt);
  if (accepted || !pending.length) return null;

  const names = pending.map((v) => NAME[v.document]).join(" and ");

  const accept = async () => {
    setError("");
    setSaving(true);
    try {
      await api("/org/legal/accept", { method: "POST", body: { versionIds: pending.map((v) => v.id) } });
      setAccepted(true);
    } catch (e) {
      setError(e instanceof ApiError ? e.display : "Something went wrong. Please try again.");
      if (e instanceof ApiError && e.status === 409) status.reload();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open onOpenChange={() => undefined}>
      <DialogContent showCloseButton={false} className="max-h-[92dvh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>We&apos;ve updated our {names}</DialogTitle>
          <DialogDescription>Please read what changed and accept to keep using Karevo.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          {pending.map((v) => (
            <div key={v.id} className="rounded-2xl border border-cloud p-4">
              <p className="text-15 font-semibold text-ink">
                {NAME[v.document]} {v.version}
              </p>
              <p className="text-13 text-ink-soft">Published {formatDateOnly(v.publishedAt)}</p>
              <p className="mt-2 text-14 text-ink">{v.summary}</p>
              <button type="button" className="mt-2 text-14 font-semibold text-brand-700 underline-offset-4 hover:underline dark:text-brand-300" onClick={() => setOpen(open === v.id ? null : v.id)}>
                {open === v.id ? "Hide the full text" : "Read the full text"}
              </button>
              {open === v.id && <div className="mt-2 max-h-64 overflow-y-auto rounded-xl bg-muted p-3 text-14 whitespace-pre-wrap text-ink">{v.body}</div>}
            </div>
          ))}
        </div>
        <Alert>{error}</Alert>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            variant="secondary"
            onClick={async () => {
              await logout();
              router.replace("/auth/login");
            }}
          >
            Sign out
          </Button>
          <Button onClick={accept} loading={saving}>
            I accept
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
