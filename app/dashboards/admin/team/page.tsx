"use client";

import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { UserAdd01Icon, UserGroupIcon } from "@hugeicons/core-free-icons";
import { useAdminData } from "@/context/AdminDataContext";
import { TeamMemberRow } from "@/components/dashboards/admin/TeamMemberRow";
import { InviteMemberModal } from "@/components/dashboards/admin/InviteMemberModal";
import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { Card, CardContent } from "@/components/ui/card";

export default function AdminTeamPage() {
  const { teamMembers } = useAdminData();
  const [inviteOpen, setInviteOpen] = useState(false);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Team</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Staff with access to manage this organisation&apos;s account.
          </p>
        </div>
        <Button
          className="h-auto shrink-0 rounded-full px-4 py-2.5"
          onClick={() => setInviteOpen(true)}
        >
          <HugeiconsIcon icon={UserAdd01Icon} size={16} />
          Invite Member
        </Button>
      </div>

      {teamMembers.length === 0 ? (
        <Card className="rounded-2xl">
          <CardContent>
            <EmptyState
              icon={<HugeiconsIcon icon={UserGroupIcon} size={22} />}
              title="No team members yet"
              message="Invite someone to help manage this organisation's account."
              action={
                <Button
                  className="h-auto rounded-full px-4 py-2.5"
                  onClick={() => setInviteOpen(true)}
                >
                  Invite Member
                </Button>
              }
            />
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {teamMembers.map((member) => (
            <TeamMemberRow key={member.id} member={member} />
          ))}
        </div>
      )}

      <InviteMemberModal open={inviteOpen} onClose={() => setInviteOpen(false)} />
    </div>
  );
}
