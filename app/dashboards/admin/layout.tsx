"use client";

import { useState, type ReactNode } from "react";
import { Home01Icon, Settings01Icon, UserGroupIcon } from "@hugeicons/core-free-icons";
import { ProtectedRoute } from "@/components/dashboards/shared/ProtectedRoute";
import { Navbar } from "@/components/dashboards/shared/Navbar";
import { Sidebar, type SidebarItem } from "@/components/dashboards/shared/Sidebar";

const NAV_ITEMS: SidebarItem[] = [
  { href: "/dashboards/admin", label: "Dashboard", icon: Home01Icon, exact: true },
  { href: "/dashboards/admin/settings", label: "Settings", icon: Settings01Icon },
  { href: "/dashboards/admin/team", label: "Team", icon: UserGroupIcon },
];

export default function AdminDashboardLayout({ children }: { children: ReactNode }) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <ProtectedRoute adminOnly>
      <div className="flex h-screen bg-background">
        <Sidebar
          items={NAV_ITEMS}
          dashboardLabel="Admin Dashboard"
          mobileOpen={mobileNavOpen}
          onMobileOpenChange={setMobileNavOpen}
        />
        <div className="flex flex-1 flex-col overflow-hidden">
          <Navbar onMenuClick={() => setMobileNavOpen(true)} />
          <main className="flex-1 overflow-y-auto bg-muted/30 p-6">{children}</main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
