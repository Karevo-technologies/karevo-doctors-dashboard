"use client";

import { useCallback, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Delete02Icon, Mail01Icon, UserAdd01Icon, UserGroupIcon } from "@hugeicons/core-free-icons";
import { useAuth } from "@/context/AuthContext";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { Modal } from "@/components/common/Modal";
import { Alert, Avatar, PageIntro, Panel } from "@/components/common/kit";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, ApiError, type InviteResult, type MemberView, type OrgRole } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { formatDateOnly } from "@/utils/formatDate";

function errText(e: unknown) {
  return e instanceof ApiError ? e.display : "Something went wrong. Please try again.";
}

/** The invite went to their inbox. The link is never shown here, so only they can use it. */
function InviteSent({ email, expiresAt }: { email: string; expiresAt: string }) {
  return (
    <div className="flex gap-3 rounded-2xl bg-muted p-4">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300">
        <HugeiconsIcon icon={Mail01Icon} size={20} />
      </span>
      <div className="min-w-0 space-y-1 text-14">
        <p className="text-foreground">
          We&apos;ve emailed an invite to <span className="font-semibold break-all">{email}</span>.
        </p>
        <p className="text-muted-foreground">
          The link in it lets them set a password and sign in. It works until {formatDateOnly(expiresAt)}. If it doesn&apos;t
          arrive, ask them to check their spam folder, then use Resend.
        </p>
      </div>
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
  const [sent, setSent] = useState<{ email: string; expiresAt: string } | null>(null);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [removing, setRemoving] = useState<MemberView | null>(null);
  const [resetting, setResetting] = useState<MemberView | null>(null);
  const [notice, setNotice] = useState("");
  const [rowError, setRowError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const openInvite = () => {
    setForm({ name: "", email: "", role: "member" });
    setSent(null);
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
      setSent({ email: res.member.email, expiresAt: res.inviteExpiresAt });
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
      setSent({ email: res.member.email, expiresAt: res.inviteExpiresAt });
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

  const resetTwoFactor = async () => {
    if (!resetting) return;
    const who = resetting;
    setBusyId(who.id);
    setRowError("");
    try {
      await api(`/org/members/${who.id}/2fa/reset`, { method: "POST" });
      setNotice(`Two-factor is off for ${who.name}. They've been signed out and can sign in with their password, then turn it on again.`);
      reload();
    } catch (e) {
      setRowError(errText(e));
    } finally {
      setResetting(null);
      setBusyId(null);
    }
  };

  const members = (data ?? []).filter((m) => m.status !== "removed");

  return (
    <div className="max-w-3xl space-y-6">
      <PageIntro title={title} description={description}>
        {isOrgAdmin && verified && (
          <Button onClick={openInvite}>
            <HugeiconsIcon icon={UserAdd01Icon} size={16} />
            Invite staff
          </Button>
        )}
      </PageIntro>

      {isOrgAdmin && !verified && (
        <Alert tone="brand">You can invite your team once Karevo has verified your organisation.</Alert>
      )}

      <Alert>{rowError}</Alert>
      {notice && <Alert tone="brand">{notice}</Alert>}

      {error ? (
        <Alert>{error.display}</Alert>
      ) : loading && !data ? (
        <LoadingSpinner />
      ) : members.length === 0 ? (
        <Panel><EmptyState
              icon={<HugeiconsIcon icon={UserGroupIcon} size={22} />}
              title="No staff yet"
              message="Invite colleagues by email to give them access."
            /></Panel>
      ) : (
        <Panel>
          {members.map((m) => (
            <div key={m.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4">
                <Avatar name={m.name} tone="brand" />
                <div className="min-w-0 flex-1 basis-40">
                  <p className="truncate text-15 font-medium text-ink">
                    {m.name}
                    {m.id === me?.id && <span className="font-normal text-muted-foreground"> (you)</span>}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">{m.email}</p>
                  <p className="text-xs text-muted-foreground">
                    {m.status === "invited" ? "Invited" : "Joined"} {formatDateOnly(m.activatedAt ?? m.createdAt)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Badge label={m.role === "admin" ? "Admin" : "Staff"} variant="neutral" />
                  <Badge
                    label={m.status === "active" ? "Active" : "Invited"}
                    variant={m.status === "active" ? "approved" : "pending"}
                  />
                  {m.twoFactorEnabled && <Badge label="2FA on" variant="approved" />}
                  {isOrgAdmin && m.twoFactorEnabled && m.id !== me?.id && (
                    <Button size="sm" variant="outline" loading={busyId === m.id} onClick={() => setResetting(m)}>
                      Reset 2FA
                    </Button>
                  )}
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
              </div>
          ))}
        </Panel>
      )}

      <Modal open={inviteOpen} onClose={() => setInviteOpen(false)} title={sent ? `Invite sent to ${form.name}` : "Invite staff"}>
        {sent ? (
          <div className="space-y-4">
            <InviteSent email={sent.email} expiresAt={sent.expiresAt} />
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
                    aria-pressed={form.role === r}
                    onClick={() => setForm((f) => ({ ...f, role: r }))}
                    className={`flex-1 rounded-2xl border-[1.5px] px-4 py-3 text-left text-14 ${
                      form.role === r ? "border-brand-600 bg-brand-50 dark:border-brand-400 dark:bg-brand-950" : "border-cloud"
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
                Send invite
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={!!resetting} onClose={() => setResetting(null)} title={`Reset two-factor for ${resetting?.name ?? ""}?`}>
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Do this only if they&apos;ve lost their phone and you&apos;re sure it&apos;s them asking. They&apos;ll be signed out
            everywhere, and set up two-factor again with their new phone after their password next time.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setResetting(null)}>
              Cancel
            </Button>
            <Button variant="destructive" loading={!!resetting && busyId === resetting.id} onClick={resetTwoFactor}>
              Reset 2FA
            </Button>
          </div>
        </div>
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
