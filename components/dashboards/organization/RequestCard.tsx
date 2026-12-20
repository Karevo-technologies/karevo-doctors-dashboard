import { HugeiconsIcon } from "@hugeicons/react";
import { ChevronRightIcon } from "@hugeicons/core-free-icons";
import { Avatar, ListRow } from "@/components/common/kit";
import { StatusBadge } from "@/components/dashboards/shared/StatusBadge";
import type { RecordRequest } from "@/mock/requestData";
import { formatDate } from "@/utils/formatDate";

interface RequestCardProps {
  request: RecordRequest;
  /** Two lines instead of three, for previews such as Home. */
  compact?: boolean;
}

/** One divided row in a list of requests. Approved ones open the records. */
export function RequestCard({ request, compact = false }: RequestCardProps) {
  const approved = request.status === "approved";
  const sent = `Sent ${formatDate(request.sentAt)}`;
  return (
    <ListRow
      href={approved ? `/dashboards/organization/requests/${request.id}/view` : undefined}
      avatar={<Avatar name={request.patientName} tone="brand" />}
      title={request.patientName}
      detail={compact ? `${request.recordType} · ${sent}` : request.kidNumber}
      meta={compact ? undefined : `${request.recordType} · ${sent}`}
      trailing={
        <>
          <StatusBadge status={request.status} />
          {approved && <HugeiconsIcon icon={ChevronRightIcon} size={18} strokeWidth={1.75} className="text-ink-soft max-sm:hidden" />}
        </>
      }
    />
  );
}
