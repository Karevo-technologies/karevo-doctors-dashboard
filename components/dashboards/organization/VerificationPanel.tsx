"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { Alert02Icon, Delete02Icon, FileUploadIcon, HourglassIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";
import {
  api,
  ApiError,
  type OrgDocumentType,
  type OrgDocumentView,
  type OrgProfileView,
  type OrgVerificationView,
} from "@/lib/api";
import { DOCUMENT_ACCEPT, prepareDocument } from "@/lib/documentUpload";
import { cn } from "@/lib/utils";
import { formatDateOnly } from "@/utils/formatDate";

const DOCUMENT_TEXT: Record<OrgDocumentType, { title: string; help: string }> = {
  registration: {
    title: "Proof of registration",
    help: "Your CAC certificate. Public institutions can use a gazette or a letter from the ministry.",
  },
  licence: {
    title: "Operating licence",
    help: "Your current licence from the body that regulates you, such as the state health facility agency, MLSCN, PCN or NAICOM.",
  },
  representative_id: {
    title: "ID of the authorised person",
    help: "NIN slip, international passport, driver's licence or voter's card.",
  },
};

function fileSize(bytes: number) {
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function errorText(e: unknown) {
  if (e instanceof ApiError) return e.display;
  return e instanceof Error ? e.message : "Something went wrong. Please try again.";
}

/**
 * All that a pending organisation sees: upload documents, send them for review
 * and wait. The API refuses patient work until Karevo approves it.
 */
export function VerificationPanel() {
  const { profile, setProfile, isOrgAdmin } = useAuth();
  const [view, setView] = useState<OrgVerificationView | null>(null);
  const [loadError, setLoadError] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [uploads, setUploads] = useState(0);

  const load = useCallback(async () => {
    try {
      const next = await api<OrgVerificationView>("/org/verification");
      setView(next);
      setLoadError("");
      // Approved: the reloaded profile opens the full dashboard.
      if (next.status !== "pending") setProfile(await api<OrgProfileView>("/org/profile"));
    } catch (e) {
      setLoadError(errorText(e));
    }
  }, [setProfile]);

  // Coming back to the tab shows Karevo's decision without a reload.
  useEffect(() => {
    const first = setTimeout(load, 0);
    window.addEventListener("focus", load);
    return () => {
      clearTimeout(first);
      window.removeEventListener("focus", load);
    };
  }, [load]);

  if (!profile) return null;
  if (!view) {
    return loadError ? (
      <div className="mx-auto max-w-2xl space-y-3">
        <p className="text-sm text-destructive">{loadError}</p>
        <Button variant="outline" onClick={load}>
          Try again
        </Button>
      </div>
    ) : (
      <LoadingSpinner />
    );
  }

  const submitted = !!view.submittedAt;
  const missing = view.documents.filter((d) => d.required && !d.file);
  const missingDetails = !profile.phone || !profile.authorisedPerson;
  const editable = isOrgAdmin && !submitted;

  const submit = async () => {
    setError("");
    setSubmitting(true);
    try {
      setView(await api<OrgVerificationView>("/org/verification/submit", { method: "POST" }));
    } catch (e) {
      setError(errorText(e));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">
          {submitted ? "We're checking your documents" : `Get ${profile.name} verified`}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {submitted
            ? "We'll email you when we've finished. You can close this page."
            : "Upload the documents below and send them to us. Patient search, requests and your team open once we've checked them."}
        </p>
      </div>

      {submitted && view.submittedAt && (
        <Notice icon={HourglassIcon} title={`Sent on ${formatDateOnly(view.submittedAt)}`}>
          Your documents are locked while we review them. If something needs changing, we&apos;ll tell you what and open
          them again.
        </Notice>
      )}
      {view.reviewMessage && !submitted && (
        <Notice icon={Alert02Icon} title="We need a change before we can verify you" warning>
          {view.reviewMessage}
        </Notice>
      )}

      <div className="space-y-3">
        {view.documents.map((doc) => (
          <DocumentCard key={doc.type} doc={doc} editable={editable} onChange={setView} onBusy={(d) => setUploads((n) => n + d)} />
        ))}
      </div>

      {!submitted &&
        (isOrgAdmin ? (
          <div className="space-y-3">
            {missingDetails && (
              <p className="text-sm text-muted-foreground">
                First add your organisation&apos;s phone number and authorised person in{" "}
                <Link href="/dashboards/admin/settings" className="font-medium text-primary hover:underline">
                  Settings
                </Link>
                .
              </p>
            )}
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button
                className="h-auto rounded-full px-5 py-2.5"
                loading={submitting}
                disabled={missing.length > 0 || missingDetails || uploads > 0}
                onClick={submit}
              >
                Send for review
              </Button>
              <p className="text-xs text-muted-foreground">
                {missing.length > 0
                  ? `${missing.length} required document${missing.length === 1 ? "" : "s"} left to upload`
                  : "You can't change your documents while we review them."}
              </p>
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Only an admin of your organisation can upload documents.</p>
        ))}
    </div>
  );
}

function Notice({
  icon,
  title,
  warning = false,
  children,
}: {
  icon: typeof Alert02Icon;
  title: string;
  warning?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex gap-3 rounded-2xl border p-4",
        warning ? "border-amber-500/40 bg-amber-500/10" : "border-primary/20 bg-accent",
      )}
    >
      <HugeiconsIcon icon={icon} size={18} className="mt-0.5 shrink-0 text-foreground" />
      <div className="min-w-0">
        <p className="text-sm font-semibold text-foreground">{title}</p>
        <p className="mt-0.5 whitespace-pre-line break-words text-sm text-muted-foreground">{children}</p>
      </div>
    </div>
  );
}

function DocumentCard({
  doc,
  editable,
  onChange,
  onBusy,
}: {
  doc: OrgDocumentView;
  editable: boolean;
  onChange: (view: OrgVerificationView) => void;
  /** +1 when a change starts, -1 when it ends. */
  onBusy: (delta: 1 | -1) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const text = DOCUMENT_TEXT[doc.type];
  const path = `/org/verification/documents/${doc.type}`;

  const run = async (change: () => Promise<OrgVerificationView>) => {
    setError("");
    setBusy(true);
    onBusy(1);
    try {
      onChange(await change());
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
      onBusy(-1);
    }
  };

  const upload = (file: File) =>
    run(async () => {
      const body = new FormData();
      body.append("file", await prepareDocument(file));
      return api<OrgVerificationView>(path, { method: "PUT", body });
    });

  return (
    <Card className="rounded-2xl">
      <CardContent className="space-y-3">
        <div className="flex items-start gap-3">
          <div
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-full",
              doc.file ? "bg-primary text-primary-foreground" : "bg-accent text-accent-foreground",
            )}
          >
            <HugeiconsIcon icon={doc.file ? Tick02Icon : FileUploadIcon} size={18} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-semibold text-foreground">{text.title}</p>
              {!doc.required && <Badge label="Optional" variant="neutral" />}
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground">{text.help}</p>
            {doc.file && (
              <p className="mt-2 break-all text-xs font-medium text-foreground">
                {doc.file.name} <span className="font-normal text-muted-foreground">· {fileSize(doc.file.size)}</span>
              </p>
            )}
          </div>
        </div>

        {error && (
          <p role="alert" className="text-xs text-destructive">
            {error}
          </p>
        )}

        {editable && (
          <div className="flex items-center gap-2 pl-[3.25rem]">
            <input
              ref={input}
              type="file"
              accept={DOCUMENT_ACCEPT}
              className="sr-only"
              tabIndex={-1}
              aria-label={`Choose a file for ${text.title}`}
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = ""; // so choosing the same file again works
                if (file) void upload(file);
              }}
            />
            <Button size="sm" variant="outline" loading={busy} onClick={() => input.current?.click()}>
              {doc.file ? "Replace" : "Upload"}
            </Button>
            {doc.file && (
              <Button
                size="icon-sm"
                variant="ghost"
                disabled={busy}
                aria-label={`Remove ${text.title}`}
                onClick={() => run(() => api<OrgVerificationView>(path, { method: "DELETE" }))}
              >
                <HugeiconsIcon icon={Delete02Icon} size={14} />
              </Button>
            )}
            {!doc.file && <span className="text-xs text-muted-foreground">PDF, JPG or PNG, up to 4 MB</span>}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
