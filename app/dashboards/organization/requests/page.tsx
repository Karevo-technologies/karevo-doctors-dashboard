"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { File01Icon, InboxIcon } from "@hugeicons/core-free-icons";
import { RequestCard } from "@/components/dashboards/organization/RequestCard";
import { EmptyState } from "@/components/common/EmptyState";
import { Button } from "@/components/common/Button";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { PageIntro, Panel, Segmented } from "@/components/common/kit";
import { api, type OrgConsentView, type Page } from "@/lib/api";
import { toRecordRequest } from "@/lib/consents";
import { useApi } from "@/lib/useApi";

const TABS = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "approved", label: "Approved" },
  { key: "declined", label: "Declined" },
] as const;
type TabKey = (typeof TABS)[number]["key"];

const fetchTab = (status: "pending" | "active" | "history") =>
  api<Page<OrgConsentView>>("/org/consent-requests", { query: { status, limit: 100 } }).then((p) =>
    p.data.map(toRecordRequest),
  );

export default function OrganizationRequestsPage() {
  const [tab, setTab] = useState<TabKey>("all");

  const fetcher = useCallback(async () => {
    const [pending, approved, declined] = await Promise.all([
      fetchTab("pending"),
      fetchTab("active"),
      fetchTab("history"),
    ]);
    return { pending, approved, declined };
  }, []);
  const { data, error, loading } = useApi(fetcher);

  const groups = data ?? { pending: [], approved: [], declined: [] };
  const all = [...groups.pending, ...groups.approved, ...groups.declined].sort((a, b) =>
    b.sentAt.localeCompare(a.sentAt),
  );
  const filtered = tab === "all" ? all : groups[tab];
  const tabCount: Record<TabKey, number> = {
    all: all.length,
    pending: groups.pending.length,
    approved: groups.approved.length,
    declined: groups.declined.length,
  };

  return (
    <div className="max-w-3xl space-y-6">
      <PageIntro title="Your Requests" description="Track the record access requests you've sent." />

      <Segmented
        label="Show requests"
        value={tab}
        onChange={setTab}
        options={TABS.map((t) => ({
          value: t.key,
          label: (
            <>
              {t.label}
              <span className="text-12 text-ink-soft tabular-nums">{tabCount[t.key]}</span>
            </>
          ),
        }))}
      />

      {loading && !data ? (
        <LoadingSpinner />
      ) : error ? (
        <Panel>
            <p className="py-4 text-14 text-danger">{error.display}</p>
          </Panel>
      ) : all.length === 0 ? (
        <Panel>
            <EmptyState
              icon={<HugeiconsIcon icon={File01Icon} size={22} />}
              title="No requests sent yet"
              message="Search for a patient to send your first record access request."
              action={
                <Link href="/dashboards/organization/search">
                  <Button>Search for Patient</Button>
                </Link>
              }
            />
          </Panel>
      ) : filtered.length === 0 ? (
        <Panel>
            <EmptyState
              icon={<HugeiconsIcon icon={InboxIcon} size={22} />}
              title="No requests here"
              message={`You have no ${tab} requests.`}
            />
          </Panel>
      ) : (
        <Panel>
          {filtered.map((r) => (
            <RequestCard key={r.id} request={r} />
          ))}
        </Panel>
      )}
    </div>
  );
}
