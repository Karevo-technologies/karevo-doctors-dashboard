"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { Clock01Icon } from "@hugeicons/core-free-icons";
import { useOrgData } from "@/context/OrgDataContext";
import { ActivityLogItem } from "@/components/dashboards/shared/ActivityLogItem";
import { EmptyState } from "@/components/common/EmptyState";
import { Card, CardContent } from "@/components/ui/card";

export default function OrganizationActivityLogPage() {
  const { activityLog } = useOrgData();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Activity Log</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          A record of everything that&apos;s happened on your account.
        </p>
      </div>
      <Card className="rounded-2xl">
        <CardContent>
          {activityLog.length === 0 ? (
            <EmptyState
              icon={<HugeiconsIcon icon={Clock01Icon} size={22} />}
              title="No activity yet"
              message="Start by searching for a patient."
            />
          ) : (
            activityLog.map((item) => <ActivityLogItem key={item.id} item={item} />)
          )}
        </CardContent>
      </Card>
    </div>
  );
}
