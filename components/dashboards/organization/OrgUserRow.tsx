"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { Delete02Icon, Mail01Icon } from "@hugeicons/core-free-icons";
import type { OrgUser } from "@/mock/orgUserData";
import { Badge } from "@/components/common/Badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/common/Button";
import { formatDateOnly } from "@/utils/formatDate";
import { useOrgData } from "@/context/OrgDataContext";

// One organisation user row, with an invited/active status badge and a remove action
export function OrgUserRow({ user }: { user: OrgUser }) {
  const { removeOrgUser } = useOrgData();

  return (
    <Card className="rounded-2xl">
      <CardContent className="flex items-center gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
          <HugeiconsIcon icon={Mail01Icon} size={16} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-foreground">{user.email}</p>
          <p className="text-xs text-muted-foreground/70">
            {user.status === "invited" ? "Invited" : "Added"} {formatDateOnly(user.invitedDate)}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Badge
            label={user.status === "active" ? "Active" : "Invited"}
            variant={user.status === "active" ? "approved" : "pending"}
          />
          <Button
            size="icon-sm"
            variant="ghost"
            className="rounded-full"
            onClick={() => removeOrgUser(user.id)}
            aria-label={`Remove ${user.email}`}
          >
            <HugeiconsIcon icon={Delete02Icon} size={14} />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
