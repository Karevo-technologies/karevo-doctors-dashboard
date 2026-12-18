"use client";

import { StaffList } from "@/components/dashboards/organization/StaffList";

export default function AdminTeamPage() {
  return (
    <StaffList
      title="Team"
      description="Invite staff, choose who's an admin, and remove people who've left."
    />
  );
}
