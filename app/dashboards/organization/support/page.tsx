"use client";

import { useCallback, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { CustomerSupportIcon } from "@hugeicons/core-free-icons";
import { Badge, type BadgeVariant } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { Alert, BackButton, PageIntro, Panel } from "@/components/common/kit";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { api, ApiError, type Ticket, type TicketStatus, type TicketSummary } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { formatDate } from "@/utils/formatDate";
import { cn } from "@/lib/utils";

const STATUS: Record<TicketStatus, { label: string; variant: BadgeVariant }> = {
  open: { label: "With Karevo", variant: "pending" },
  waiting: { label: "Karevo replied", variant: "viewed" },
  resolved: { label: "Resolved", variant: "approved" },
  closed: { label: "Closed", variant: "neutral" },
};

const errText = (e: unknown) => (e instanceof ApiError ? e.display : "Something went wrong. Please try again.");

function NewRequest({ onCreated, onCancel }: { onCreated: (t: Ticket) => void; onCancel?: () => void }) {
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    setError("");
    setSaving(true);
    try {
      onCreated(await api<Ticket>("/org/support/tickets", { method: "POST", body: { subject: subject.trim(), message: message.trim() } }));
    } catch (e) {
      setError(errText(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Panel title="Ask Karevo for help" description="Our team replies here, usually within one working day. We'll email you when there's a reply." bodyClassName="space-y-4 py-4">
      <div className="space-y-1.5">
        <Label htmlFor="support-subject">Subject</Label>
        <Input id="support-subject" maxLength={120} value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="e.g. A patient's record won't upload" />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="support-message">How can we help?</Label>
        <Textarea id="support-message" rows={5} maxLength={5000} value={message} onChange={(e) => setMessage(e.target.value)} />
        <p className="text-13 text-ink-soft">Only include patient details if we need them to help. Karevo will never ask for your password or a code.</p>
      </div>
      <Alert>{error}</Alert>
      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button onClick={submit} loading={saving} disabled={subject.trim().length < 3 || message.trim().length < 10}>
          Send request
        </Button>
      </div>
    </Panel>
  );
}

function Thread({ id, onBack, onChanged }: { id: string; onBack: () => void; onChanged: () => void }) {
  const loaded = useApi(useCallback(() => api<Ticket>(`/org/support/tickets/${id}`), [id]));
  const [shown, setShown] = useState<Ticket | null>(null);
  const [reply, setReply] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const t = shown ?? loaded.data ?? null;

  const send = async () => {
    setError("");
    setSending(true);
    try {
      setShown(await api<Ticket>(`/org/support/tickets/${id}/messages`, { method: "POST", body: { message: reply.trim() } }));
      setReply("");
      onChanged();
    } catch (e) {
      setError(errText(e));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <BackButton onClick={onBack} label="Back to your requests" />
        <div className="min-w-0">
          <h1 className="truncate text-[22px] font-bold tracking-tight text-ink">{t ? t.subject : "Support request"}</h1>
          {t && <p className="text-13 text-ink-soft">Request #{t.ref} · opened {formatDate(t.createdAt)}</p>}
        </div>
      </div>
      {loaded.error ? (
        <Alert>{loaded.error.display}</Alert>
      ) : !t ? (
        <LoadingSpinner />
      ) : (
        <Panel bodyClassName="space-y-4 py-4">
          <div>
            <Badge label={STATUS[t.status].label} variant={STATUS[t.status].variant} />
          </div>
          <ol className="space-y-3" aria-label="Messages">
            {t.messages.map((m) => (
              <li key={m.id} className={cn("max-w-[88%] rounded-2xl px-4 py-3 text-15", m.from === "you" ? "ml-auto bg-brand-50 dark:bg-brand-950" : "bg-muted")}>
                <p className="mb-1 text-12 font-semibold text-ink-soft">
                  {m.from === "you" ? "You" : "Karevo support"} · {formatDate(m.createdAt)}
                </p>
                <p className="whitespace-pre-wrap break-words text-ink">{m.body}</p>
              </li>
            ))}
          </ol>
          {t.status === "closed" ? (
            <p className="rounded-2xl bg-muted p-4 text-14 text-ink-soft">This request is closed. If you still need help, open a new request.</p>
          ) : (
            <div className="space-y-2 border-t border-cloud pt-4">
              <Label htmlFor="support-reply">Reply</Label>
              <Textarea id="support-reply" rows={3} maxLength={5000} value={reply} onChange={(e) => setReply(e.target.value)} />
              <Alert>{error}</Alert>
              <div className="flex justify-end">
                <Button onClick={send} loading={sending} disabled={!reply.trim()}>
                  Send reply
                </Button>
              </div>
            </div>
          )}
        </Panel>
      )}
    </div>
  );
}

export default function SupportPage() {
  const list = useApi(useCallback(() => api<TicketSummary[]>("/org/support/tickets"), []));
  const [openId, setOpenId] = useState<string | null>(null);
  const [writing, setWriting] = useState(false);

  if (openId) {
    return (
      <div className="max-w-3xl">
        <Thread id={openId} onBack={() => setOpenId(null)} onChanged={list.reload} />
      </div>
    );
  }

  const tickets = list.data ?? [];
  const showForm = writing || (list.data !== undefined && tickets.length === 0);

  return (
    <div className="max-w-3xl space-y-6">
      <PageIntro title="Help & support" description="Questions or problems with Karevo? Ask our team here. Only you can see your requests.">
        {!showForm && tickets.length > 0 && <Button onClick={() => setWriting(true)}>New request</Button>}
      </PageIntro>

      {showForm && (
        <NewRequest
          onCreated={(t) => {
            setWriting(false);
            list.reload();
            setOpenId(t.id);
          }}
          onCancel={tickets.length > 0 ? () => setWriting(false) : undefined}
        />
      )}

      {list.error ? (
        <Alert>{list.error.display}</Alert>
      ) : list.loading && !list.data ? (
        <LoadingSpinner />
      ) : tickets.length === 0 ? (
        !showForm && <EmptyState icon={<HugeiconsIcon icon={CustomerSupportIcon} size={22} />} title="No requests yet" message="Requests you send appear here." />
      ) : (
        <Panel title="Your requests">
          {tickets.map((t) => (
            <button key={t.id} type="button" onClick={() => setOpenId(t.id)} className="flex w-full flex-wrap items-center justify-between gap-3 py-4 text-left">
              <div className="min-w-0">
                <p className="truncate text-15 font-semibold text-ink">{t.subject}</p>
                <p className="text-13 text-ink-soft">
                  #{t.ref} · last message {formatDate(t.lastMessageAt)}
                </p>
              </div>
              <Badge label={STATUS[t.status].label} variant={STATUS[t.status].variant} />
            </button>
          ))}
        </Panel>
      )}
    </div>
  );
}
