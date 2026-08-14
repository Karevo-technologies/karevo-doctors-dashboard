"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { Delete02Icon } from "@hugeicons/core-free-icons";
import type { TeamMember } from "@/mock/teamData";
import { Badge } from "@/components/common/Badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/common/Button";
import { formatDateOnly } from "@/utils/formatDate";
import { useAdminData } from "@/context/AdminDataContext";

function getInitials(name: string) {
  const words = name.replace(/^Dr\.?\s+/i, "").split(" ").filter(Boolean);
  return ((words[0]?.[0] ?? "") + (words[words.length - 1]?.[0] ?? "")).toUpperCase();
}

// One team member row, with a role badge and a remove action
export function TeamMemberRow({ member }: { member: TeamMember }) {
  const { removeTeamMember } = useAdminData();

  return (
    <Card className="rounded-2xl">
      <CardContent className="flex items-center gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-semibold text-accent-foreground">
          {getInitials(member.name)}
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-foreground">{member.name}</p>
          <p className="truncate text-sm text-muted-foreground">{member.email}</p>
          <p className="mt-1 text-xs text-muted-foreground/70">
            Added {formatDateOnly(member.addedDate)}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Badge
            label={member.role === "admin" ? "Admin" : "Member"}
            variant={member.role === "admin" ? "approved" : "neutral"}
          />
          <Button
            size="icon-sm"
            variant="ghost"
            className="rounded-full"
            onClick={() => removeTeamMember(member.id)}
            aria-label={`Remove ${member.name}`}
          >
            <HugeiconsIcon icon={Delete02Icon} size={14} />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
