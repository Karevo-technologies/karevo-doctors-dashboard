"use client";

import { useState, type ReactNode } from "react";
import {
  Home01Icon,
  Search01Icon,
  Task01Icon,
  Clock01Icon,
  UserGroupIcon,
  Upload01Icon,
  SecurityCheckIcon,
} from "@hugeicons/core-free-icons";
import { useAuth } from "@/context/AuthContext";
import { VerificationPanel } from "@/components/dashboards/organization/VerificationPanel";
import { ProtectedRoute } from "@/components/dashboards/shared/ProtectedRoute";
import { Navbar } from "@/components/dashboards/shared/Navbar";
import { Sidebar, type SidebarItem } from "@/components/dashboards/shared/Sidebar";

const NAV_ITEMS: SidebarItem[] = [
  { href: "/dashboards/organization", label: "Dashboard", icon: Home01Icon, exact: true },
  { href: "/dashboards/organization/search", label: "Find a Patient", icon: Search01Icon },
  { href: "/dashboards/organization/records", label: "Upload Records", icon: Upload01Icon },
  { href: "/dashboards/organization/requests", label: "Requests", icon: Task01Icon },
  { href: "/dashboards/organization/activity", label: "Activity Log", icon: Clock01Icon },
  { href: "/dashboards/organization/users", label: "Users", icon: UserGroupIcon },
];

/** Until Karevo approves an organisation, the API refuses all the pages above. */
const PENDING_NAV_ITEMS: SidebarItem[] = [{ href: "/dashboards/organization", label: "Get verified", icon: SecurityCheckIcon }];

export default function OrganizationDashboardLayout({ children }: { children: ReactNode }) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const { profile } = useAuth();
  const pending = profile?.status === "pending";

  return (
    <ProtectedRoute>
      <div className="flex h-screen bg-background">
        <Sidebar
          items={pending ? PENDING_NAV_ITEMS : NAV_ITEMS}
          dashboardLabel="Organization Dashboard"
          mobileOpen={mobileNavOpen}
          onMobileOpenChange={setMobileNavOpen}
        />
        <div className="flex flex-1 flex-col overflow-hidden">
          <Navbar
            searchHref={pending ? undefined : "/dashboards/organization/search"}
            onMenuClick={() => setMobileNavOpen(true)}
          />
          <main className="flex-1 overflow-y-auto bg-muted/30 p-6">{pending ? <VerificationPanel /> : children}</main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
