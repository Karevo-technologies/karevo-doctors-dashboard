"use client";

import { useState } from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { File01Icon, InboxIcon } from "@hugeicons/core-free-icons";
import { useOrgData } from "@/context/OrgDataContext";
import { filterRequests, getRequestCounts } from "@/utils/statusHelpers";
import { RequestCard } from "@/components/dashboards/organization/RequestCard";
import { EmptyState } from "@/components/common/EmptyState";
import { Button } from "@/components/common/Button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const TABS = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "approved", label: "Approved" },
  { key: "declined", label: "Declined" },
] as const;

export default function OrganizationRequestsPage() {
  const { requests } = useOrgData();
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("all");

  const filtered = filterRequests(requests, tab);
  const counts = getRequestCounts(requests);
  const tabCount: Record<(typeof TABS)[number]["key"], number> = {
    all: counts.total,
    pending: counts.pending,
    approved: counts.approved,
    declined: counts.declined,
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Your Requests</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Track the record access requests you&apos;ve sent.
        </p>
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as (typeof TABS)[number]["key"])}>
        <TabsList className="h-auto rounded-full bg-muted p-1">
          {TABS.map((t) => (
            <TabsTrigger key={t.key} value={t.key} className="rounded-full px-4 py-1.5">
              {t.label}
              <span className="ml-1 text-xs text-muted-foreground">{tabCount[t.key]}</span>
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {requests.length === 0 ? (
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
