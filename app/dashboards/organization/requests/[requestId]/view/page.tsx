"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { SquareLock02Icon } from "@hugeicons/core-free-icons";
import { useOrgData } from "@/context/OrgDataContext";
import { RecordViewer } from "@/components/dashboards/organization/RecordViewer";
import { EmptyState } from "@/components/common/EmptyState";
import { Button } from "@/components/common/Button";

export default function OrganizationRecordViewPage() {
  const params = useParams<{ requestId: string }>();
  const { requests, markRecordViewed } = useOrgData();
  const request = requests.find((r) => r.id === params.requestId);

  useEffect(() => {
    if (request && request.status === "approved") {
      markRecordViewed(request.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request?.id, request?.status]);

  if (!request || request.status !== "approved" || !request.recordContent) {
    return (
      <div className="mx-auto max-w-2xl">
        <EmptyState
          icon={<HugeiconsIcon icon={SquareLock02Icon} size={22} />}
          title="This record is not available"
          message="The request may still be pending or was declined."
          action={
            <Link href="/dashboards/organization/requests">
              <Button variant="outline">Back to Requests</Button>
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <RecordViewer
        patientName={request.patientName}
        kidNumber={request.kidNumber}
        recordType={request.recordType}
        content={request.recordContent}
        approvedAt={request.respondedAt}
      />
      <Link href="/dashboards/organization/requests">
        <Button variant="outline">Back to Requests</Button>
      </Link>
    </div>
  );
}
