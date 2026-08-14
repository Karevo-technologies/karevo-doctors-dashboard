"use client";

import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { UserAdd01Icon, UserGroupIcon } from "@hugeicons/core-free-icons";
import { useOrgData } from "@/context/OrgDataContext";
import { OrgUserRow } from "@/components/dashboards/organization/OrgUserRow";
import { InviteUserModal } from "@/components/dashboards/organization/InviteUserModal";
import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { Card, CardContent } from "@/components/ui/card";

export default function OrganizationUsersPage() {
  const { orgUsers } = useOrgData();
  const [inviteOpen, setInviteOpen] = useState(false);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Users</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            People at your organisation who can access this dashboard.
          </p>
        </div>
        <Button
          className="h-auto shrink-0 rounded-full px-4 py-2.5"
          onClick={() => setInviteOpen(true)}
        >
          <HugeiconsIcon icon={UserAdd01Icon} size={16} />
          Invite User
        </Button>
      </div>

      {orgUsers.length === 0 ? (
        <Card className="rounded-2xl">
          <CardContent>
            <EmptyState
              icon={<HugeiconsIcon icon={UserGroupIcon} size={22} />}
              title="No users yet"
              message="Invite someone by email to give them access to your organisation."
              action={
                <Button className="h-auto rounded-full px-4 py-2.5" onClick={() => setInviteOpen(true)}>
                  Invite User
                </Button>
              }
            />
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {orgUsers.map((user) => (
            <OrgUserRow key={user.id} user={user} />
          ))}
        </div>
      )}

      <InviteUserModal open={inviteOpen} onClose={() => setInviteOpen(false)} />
    </div>
  );
}
