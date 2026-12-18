"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { File01Icon, InboxIcon } from "@hugeicons/core-free-icons";
import { RequestCard } from "@/components/dashboards/organization/RequestCard";
import { EmptyState } from "@/components/common/EmptyState";
import { Button } from "@/components/common/Button";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Your Requests</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Track the record access requests you&apos;ve sent.
        </p>
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as TabKey)}>
        <TabsList className="h-auto rounded-full bg-muted p-1">
          {TABS.map((t) => (
            <TabsTrigger key={t.key} value={t.key} className="rounded-full px-4 py-1.5">
              {t.label}
              <span className="ml-1 text-xs text-muted-foreground">{tabCount[t.key]}</span>
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {loading && !data ? (
        <LoadingSpinner />
      ) : error ? (
        <Card className="rounded-2xl">
          <CardContent>
            <p className="text-sm text-destructive">{error.display}</p>
          </CardContent>
        </Card>
      ) : all.length === 0 ? (
        <Card className="rounded-2xl">
          <CardContent>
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
          </CardContent>
        </Card>
      ) : filtered.length === 0 ? (
        <Card className="rounded-2xl">
          <CardContent>
            <EmptyState
              icon={<HugeiconsIcon icon={InboxIcon} size={22} />}
              title="No requests here"
              message={`You have no ${tab} requests.`}
            />
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((r) => (
            <RequestCard key={r.id} request={r} />
          ))}
        </div>
      )}
    </div>
  );
}
