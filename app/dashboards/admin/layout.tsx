"use client";

import type { ReactNode } from "react";
import { Home01Icon, Settings01Icon, SquareLock02Icon, UserGroupIcon } from "@hugeicons/core-free-icons";
import { DashboardShell } from "@/components/dashboards/shared/DashboardShell";
import { ProtectedRoute } from "@/components/dashboards/shared/ProtectedRoute";
import type { NavItem } from "@/components/dashboards/shared/Sidebar";

const NAV_ITEMS: NavItem[] = [
  { href: "/dashboards/admin", label: "Home", icon: Home01Icon, exact: true },
  { href: "/dashboards/admin/settings", label: "Settings", icon: Settings01Icon },
  { href: "/dashboards/admin/team", label: "Team", icon: UserGroupIcon },
  { href: "/dashboards/organization/security", label: "Account security", icon: SquareLock02Icon },
];

export default function AdminDashboardLayout({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute adminOnly>
      <DashboardShell items={NAV_ITEMS} tabs={3} dashboardLabel="Admin">
        {children}
      </DashboardShell>
    </ProtectedRoute>
  );
}
