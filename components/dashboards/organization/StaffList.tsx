"use client";

import { useCallback, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Copy01Icon, Delete02Icon, Mail01Icon, UserAdd01Icon, UserGroupIcon } from "@hugeicons/core-free-icons";
import { useAuth } from "@/context/AuthContext";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { Modal } from "@/components/common/Modal";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, ApiError, type InviteResult, type MemberView, type OrgRole } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { formatDateOnly } from "@/utils/formatDate";

function errText(e: unknown) {
  return e instanceof ApiError ? e.display : "Something went wrong. Please try again.";
}

function InviteLink({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/40 p-2">
        <code className="min-w-0 flex-1 truncate text-xs text-foreground">{url}</code>
        <Button
          size="sm"
          variant="outline"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(url);
              setCopied(true);
            } catch {
              /* clipboard blocked: the link is still selectable */
            }
          }}
        >
          <HugeiconsIcon icon={Copy01Icon} size={14} />
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        Send this link to them (email or WhatsApp). It lets them set a password and sign in. It expires, so resend it if
        they don&apos;t use it in time.
      </p>
    </div>
  );
}

/** Staff list for the organisation. Admins can invite, resend invites and remove people. */
export function StaffList({ title, description }: { title: string; description: string }) {
  const { member: me, isOrgAdmin, profile } = useAuth();
  // The API refuses invites until Karevo verifies the organisation.
  const verified = profile?.status === "verified";
  const { data, error, loading, reload } = useApi(useCallback(() => api<MemberView[]>("/org/members"), []));

  const [inviteOpen, setInviteOpen] = useState(false);
  const [form, setForm] = useState<{ name: string; email: string; role: OrgRole }>({ name: "", email: "", role: "member" });
  const [inviteUrl, setInviteUrl] = useState<string | null>(null);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [removing, setRemoving] = useState<MemberView | null>(null);
  const [rowError, setRowError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const openInvite = () => {
    setForm({ name: "", email: "", role: "member" });
    setInviteUrl(null);
    setFormError("");
    setInviteOpen(true);
  };

  const sendInvite = async () => {
    if (form.name.trim().length < 2 || !form.email.trim()) {
      setFormError("Add their name and work email.");
      return;
    }
    setSaving(true);
    setFormError("");
    try {
      const res = await api<InviteResult>("/org/members", {
        method: "POST",
        body: { name: form.name.trim(), email: form.email.trim(), role: form.role },
      });
      setInviteUrl(res.inviteUrl);
      reload();
    } catch (e) {
      setFormError(errText(e));
    } finally {
      setSaving(false);
    }
  };

  const resend = async (m: MemberView) => {
    setBusyId(m.id);
    setRowError("");
    try {
      const res = await api<InviteResult>(`/org/members/${m.id}/invite`, { method: "POST" });
      setForm({ name: m.name, email: m.email, role: m.role });
      setInviteUrl(res.inviteUrl);
      setFormError("");
      setInviteOpen(true);
    } catch (e) {
      setRowError(errText(e));
    } finally {
      setBusyId(null);
    }
  };

  const remove = async () => {
    if (!removing) return;
    setBusyId(removing.id);
    setRowError("");
    try {
      await api(`/org/members/${removing.id}`, { method: "DELETE" });
      setRemoving(null);
      reload();
    } catch (e) {
      setRowError(errText(e));
      setRemoving(null);
    } finally {
      setBusyId(null);
    }
  };

  const members = (data ?? []).filter((m) => m.status !== "removed");

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground">{title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        </div>
        {isOrgAdmin && verified && (
          <Button className="h-auto shrink-0 rounded-full px-4 py-2.5" onClick={openInvite}>
            <HugeiconsIcon icon={UserAdd01Icon} size={16} />
            Invite staff
          </Button>
        )}
      </div>

      {isOrgAdmin && !verified && (
        <p className="rounded-2xl border border-primary/20 bg-accent p-4 text-sm text-foreground">
          You can invite your team once Karevo has verified your organisation.
        </p>
      )}

      {rowError && <p className="text-sm text-destructive">{rowError}</p>}

      {error ? (
        <p className="text-sm text-destructive">{error.display}</p>
      ) : loading && !data ? (
        <LoadingSpinner />
      ) : members.length === 0 ? (
        <Card className="rounded-2xl">
          <CardContent>
            <EmptyState
              icon={<HugeiconsIcon icon={UserGroupIcon} size={22} />}
              title="No staff yet"
              message="Invite colleagues by email to give them access."
            />
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {members.map((m) => (
            <Card key={m.id} className="rounded-2xl">
              <CardContent className="flex flex-wrap items-center gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
                  <HugeiconsIcon icon={Mail01Icon} size={16} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-foreground">
                    {m.name}
                    {m.id === me?.id && <span className="font-normal text-muted-foreground"> (you)</span>}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">{m.email}</p>
                  <p className="text-xs text-muted-foreground/70">
                    {m.status === "invited" ? "Invited" : "Joined"} {formatDateOnly(m.activatedAt ?? m.createdAt)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Badge label={m.role === "admin" ? "Admin" : "Staff"} variant="neutral" />
                  <Badge
                    label={m.status === "active" ? "Active" : "Invited"}
                    variant={m.status === "active" ? "approved" : "pending"}
                  />
                  {isOrgAdmin && verified && m.status === "invited" && (
                    <Button size="sm" variant="outline" loading={busyId === m.id} onClick={() => resend(m)}>
                      Resend
                    </Button>
                  )}
                  {isOrgAdmin && m.id !== me?.id && (
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      className="rounded-full"
                      onClick={() => setRemoving(m)}
                      aria-label={`Remove ${m.name}`}
                    >
                      <HugeiconsIcon icon={Delete02Icon} size={14} />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Modal open={inviteOpen} onClose={() => setInviteOpen(false)} title={inviteUrl ? `Invite link for ${form.name}` : "Invite staff"}>
        {inviteUrl ? (
          <div className="space-y-4">
            <InviteLink url={inviteUrl} />
            <div className="flex justify-end">
              <Button onClick={() => setInviteOpen(false)}>Done</Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="staff-name">Full name</Label>
              <Input id="staff-name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="staff-email">Work email</Label>
              <Input
                id="staff-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Access</Label>
              <div className="flex gap-2">
                {(["member", "admin"] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, role: r }))}
                    className={`flex-1 rounded-xl border px-3 py-2 text-left text-sm ${
                      form.role === r ? "border-primary bg-primary/5" : "border-border"
                    }`}
                  >
                    <span className="font-medium text-foreground">{r === "admin" ? "Admin" : "Staff"}</span>
                    <span className="block text-xs text-muted-foreground">
                      {r === "admin" ? "Also manages staff and settings" : "Patients, records and requests"}
                    </span>
                  </button>
                ))}
              </div>
            </div>
            {formError && <p className="text-xs text-destructive">{formError}</p>}
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setInviteOpen(false)}>
                Cancel
              </Button>
              <Button loading={saving} onClick={sendInvite}>
                Create invite
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={!!removing} onClose={() => setRemoving(null)} title={`Remove ${removing?.name ?? ""}?`}>
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            They&apos;ll be signed out and won&apos;t be able to access your organisation&apos;s patients any more. Their
            past activity stays in the log.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setRemoving(null)}>
              Cancel
            </Button>
            <Button variant="destructive" loading={!!removing && busyId === removing.id} onClick={remove}>
              Remove
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
