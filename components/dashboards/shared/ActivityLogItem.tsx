import { AlertCircleIcon, CheckmarkCircle01Icon, Clock01Icon, EyeIcon } from "@hugeicons/core-free-icons";
import { Avatar, type Tone } from "@/components/common/kit";
import type { ActivityStatus } from "@/mock/activityData";
import { formatDate } from "@/utils/formatDate";

const LOOK: Record<ActivityStatus, { icon: typeof Clock01Icon; tone: Tone }> = {
  pending: { icon: Clock01Icon, tone: "warning" },
  approved: { icon: CheckmarkCircle01Icon, tone: "success" },
  declined: { icon: AlertCircleIcon, tone: "danger" },
  viewed: { icon: EyeIcon, tone: "neutral" },
};

interface ActivityLogItemProps {
  item: { id: string; action: string; description: string; timestamp: string; status: ActivityStatus };
}

/** One divided row in an activity log. */
export function ActivityLogItem({ item }: ActivityLogItemProps) {
  const look = LOOK[item.status] ?? LOOK.viewed;
  return (
    <div className="flex items-start gap-4 py-3.5">
      <Avatar icon={look.icon} tone={look.tone} />
      <div className="min-w-0 flex-1">
        <p className="text-15 font-medium text-ink">{item.action}</p>
        <p className="text-13 break-words text-ink-soft">{item.description}</p>
        <p className="mt-0.5 text-12 text-ink-soft tabular-nums">{formatDate(item.timestamp)}</p>
      </div>
    </div>
  );
}
