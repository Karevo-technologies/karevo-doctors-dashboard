import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ViewIcon, File01Icon } from "@hugeicons/core-free-icons";
import type { RecordRequest } from "@/mock/requestData";
import { StatusBadge } from "@/components/dashboards/shared/StatusBadge";
import { BADGE_VARIANT_CLASSES } from "@/components/common/Badge";
import { formatDate } from "@/utils/formatDate";
import { Card, CardContent } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface RequestCardProps {
  request: RecordRequest;
  /** Row layout with a leading icon chip, used for compact previews (e.g. dashboard home) */
  compact?: boolean;
}

// One request in the requests list, with a status-appropriate call to action.
// `compact` renders it as an icon-led row instead of a bordered card.
export function RequestCard({ request, compact = false }: RequestCardProps) {
  if (compact) {
    return (
      <div className="flex items-center gap-3 border-b border-border py-3.5 last:border-b-0">
        <div
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-full",
            BADGE_VARIANT_CLASSES[request.status]
          )}
        >
          <HugeiconsIcon icon={File01Icon} size={15} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-foreground">{request.patientName}</p>
          <p className="truncate text-[13px] text-muted-foreground">
            {request.recordType} · Sent {formatDate(request.sentAt)}
          </p>
        </div>
        <StatusBadge status={request.status} />
      </div>
    );
  }

  return (
    <Card className="rounded-2xl">
      <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-full",
              BADGE_VARIANT_CLASSES[request.status]
            )}
          >
            <HugeiconsIcon icon={File01Icon} size={16} />
          </div>
          <div>
            <p className="font-semibold text-foreground">{request.patientName}</p>
            <p className="text-sm text-muted-foreground">
              {request.kidNumber} · {request.recordType}
            </p>
            <p className="mt-1 text-xs text-muted-foreground/70">
              Sent {formatDate(request.sentAt)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 pl-13 sm:pl-0">
          <StatusBadge status={request.status} />
          {request.status === "approved" && (
            <Link
              href={`/dashboards/organization/requests/${request.id}/view`}
              className={cn(
                buttonVariants({ size: "sm" }),
                "h-auto rounded-full px-3.5 py-2 gap-1.5"
              )}
            >
              <HugeiconsIcon icon={ViewIcon} size={14} />
              View Record
            </Link>
          )}
          {request.status === "pending" && (
            <span className="rounded-full bg-muted px-3.5 py-2 text-xs font-medium text-muted-foreground">
              Awaiting Response
            </span>
          )}
          {request.status === "declined" && (
            <span className="rounded-full bg-muted px-3.5 py-2 text-xs font-medium text-muted-foreground">
              Access Declined
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
