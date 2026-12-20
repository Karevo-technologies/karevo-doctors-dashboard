"use client";

import { useCallback, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Clock01Icon } from "@hugeicons/core-free-icons";
import { ActivityLogItem } from "@/components/dashboards/shared/ActivityLogItem";
import { EmptyState } from "@/components/common/EmptyState";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { Button } from "@/components/common/Button";
import { PageIntro, Panel } from "@/components/common/kit";
import { api, toActivityItem, type OrgActivityView, type Page } from "@/lib/api";
import { useApi } from "@/lib/useApi";

export default function OrganizationActivityLogPage() {
  const first = useApi(useCallback(() => api<Page<OrgActivityView>>("/org/activity", { query: { limit: 30 } }), []));
  const [more, setMore] = useState<{ rows: OrgActivityView[]; cursor: string | null } | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);

  const rows = [...(first.data?.data ?? []), ...(more?.rows ?? [])];
  const nextCursor = more ? more.cursor : first.data?.nextCursor ?? null;

  const loadMore = async () => {
    if (!nextCursor) return;
    setLoadingMore(true);
    try {
      const page = await api<Page<OrgActivityView>>("/org/activity", { query: { limit: 30, cursor: nextCursor } });
      setMore({ rows: [...(more?.rows ?? []), ...page.data], cursor: page.nextCursor });
    } finally {
      setLoadingMore(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <PageIntro title="Activity Log" description="Everything your team has done on Karevo: check-ins, uploads, requests and record views." />

      <Panel>
          {first.error ? (
            <p className="py-4 text-sm text-destructive">{first.error.display}</p>
          ) : first.loading && !first.data ? (
            <LoadingSpinner />
          ) : rows.length === 0 ? (
            <EmptyState
              icon={<HugeiconsIcon icon={Clock01Icon} size={22} />}
              title="No activity yet"
              message="Check in a patient or search for one to get started."
            />
          ) : (
            rows.map((item) => <ActivityLogItem key={item.id} item={toActivityItem(item)} />)
          )}
        </Panel>

      {nextCursor && (
        <Button variant="secondary" loading={loadingMore} onClick={loadMore} className="w-full">
          Load more
        </Button>
      )}
    </div>
  );
}
