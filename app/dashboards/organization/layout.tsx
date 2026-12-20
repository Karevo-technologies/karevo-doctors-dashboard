"use client";

import type { ReactNode } from "react";
import {
  Home01Icon,
  Search01Icon,
  Task01Icon,
  Clock01Icon,
  UserGroupIcon,
  Upload01Icon,
  SecurityCheckIcon,
  Settings01Icon,
} from "@hugeicons/core-free-icons";
import { useAuth } from "@/context/AuthContext";
import { VerificationPanel } from "@/components/dashboards/organization/VerificationPanel";
import { DashboardShell } from "@/components/dashboards/shared/DashboardShell";
import { ProtectedRoute } from "@/components/dashboards/shared/ProtectedRoute";
import type { NavItem } from "@/components/dashboards/shared/Sidebar";

const NAV_ITEMS: NavItem[] = [
  { href: "/dashboards/organization", label: "Home", icon: Home01Icon, exact: true },
  { href: "/dashboards/organization/search", label: "Find a Patient", tabLabel: "Patients", icon: Search01Icon },
  { href: "/dashboards/organization/requests", label: "Requests", icon: Task01Icon },
  { href: "/dashboards/organization/records", label: "Upload Records", description: "Add a record to a patient's profile", icon: Upload01Icon },
  { href: "/dashboards/organization/activity", label: "Activity Log", description: "Everything your team has done", icon: Clock01Icon },
  { href: "/dashboards/organization/users", label: "Users", description: "People who can sign in here", icon: UserGroupIcon },
];

/** Until Karevo approves an organisation, the API refuses all the pages above. */
const GET_VERIFIED: NavItem = { href: "/dashboards/organization", label: "Get verified", icon: SecurityCheckIcon };
const SETTINGS: NavItem = { href: "/dashboards/admin/settings", label: "Settings", icon: Settings01Icon };

export default function OrganizationDashboardLayout({ children }: { children: ReactNode }) {
  const { profile, isOrgAdmin } = useAuth();
  const pending = profile?.status === "pending";

  return (
    <ProtectedRoute>
      {pending ? (
        <DashboardShell items={isOrgAdmin ? [GET_VERIFIED, SETTINGS] : [GET_VERIFIED]} tabs={2} dashboardLabel="Organisation">
          <VerificationPanel />
        </DashboardShell>
      ) : (
        <DashboardShell items={NAV_ITEMS} tabs={3} dashboardLabel="Organisation" checkIn searchHref="/dashboards/organization/search">
          {children}
        </DashboardShell>
      )}
    </ProtectedRoute>
  );
}
