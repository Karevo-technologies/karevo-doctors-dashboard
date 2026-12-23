"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import {
  Home01Icon,
  NoteEditIcon,
  Search01Icon,
  Task01Icon,
  Clock01Icon,
  UserGroupIcon,
  Upload01Icon,
  SecurityCheckIcon,
  Settings01Icon,
  SquareLock02Icon,
  CustomerSupportIcon,
} from "@hugeicons/core-free-icons";
import { useAuth } from "@/context/AuthContext";
import { VerificationPanel } from "@/components/dashboards/organization/VerificationPanel";
import { DashboardShell } from "@/components/dashboards/shared/DashboardShell";
import { ProtectedRoute } from "@/components/dashboards/shared/ProtectedRoute";
import type { NavItem } from "@/components/dashboards/shared/Sidebar";

const SECURITY_HREF = "/dashboards/organization/security";
const ACCOUNT_SECURITY: NavItem = { href: SECURITY_HREF, label: "Account security", description: "Two-factor sign-in", icon: SquareLock02Icon };
const SUPPORT_HREF = "/dashboards/organization/support";
const SUPPORT: NavItem = { href: SUPPORT_HREF, label: "Help & support", tabLabel: "Help", description: "Ask Karevo for help", icon: CustomerSupportIcon };

const NAV_ITEMS: NavItem[] = [
  { href: "/dashboards/organization", label: "Home", icon: Home01Icon, exact: true },
  { href: "/dashboards/organization/search", label: "Find a Patient", tabLabel: "Patients", icon: Search01Icon },
  { href: "/dashboards/organization/requests", label: "Requests", icon: Task01Icon },
  { href: "/dashboards/organization/records", label: "Upload Records", description: "Add a record to a patient's profile", icon: Upload01Icon },
  { href: "/dashboards/organization/activity", label: "Activity Log", description: "Everything your team has done", icon: Clock01Icon },
  { href: "/dashboards/organization/users", label: "Users", description: "People who can sign in here", icon: UserGroupIcon },
  ACCOUNT_SECURITY,
  SUPPORT,
];

/** Only admins can build templates. Staff choose them when they add a record. */
const TEMPLATES: NavItem = { href: "/dashboards/organization/templates", label: "Templates", description: "Forms your staff fill in for records", icon: NoteEditIcon };
const ADMIN_NAV_ITEMS = NAV_ITEMS.flatMap((item) => (item.href.endsWith("/records") ? [item, TEMPLATES] : [item]));

/** Until Karevo approves an organisation, the API refuses all the pages above. */
const GET_VERIFIED: NavItem = { href: "/dashboards/organization", label: "Get verified", icon: SecurityCheckIcon, exact: true };
const SETTINGS: NavItem = { href: "/dashboards/admin/settings", label: "Settings", icon: Settings01Icon };

export default function OrganizationDashboardLayout({ children }: { children: ReactNode }) {
  const { profile, isOrgAdmin } = useAuth();
  const pending = profile?.status === "pending";
  const pathname = usePathname();

  return (
    <ProtectedRoute>
      {pending ? (
        <DashboardShell
          items={isOrgAdmin ? [GET_VERIFIED, SETTINGS, ACCOUNT_SECURITY, SUPPORT] : [GET_VERIFIED, ACCOUNT_SECURITY, SUPPORT]}
          tabs={isOrgAdmin ? 3 : 2}
          dashboardLabel="Organisation"
        >
          {/* Account security and support work before verification; the other pages don't. */}
          {pathname === SECURITY_HREF || pathname === SUPPORT_HREF ? children : <VerificationPanel />}
        </DashboardShell>
      ) : (
        <DashboardShell items={isOrgAdmin ? ADMIN_NAV_ITEMS : NAV_ITEMS} tabs={3} dashboardLabel="Organisation" checkIn searchHref="/dashboards/organization/search">
          {children}
        </DashboardShell>
      )}
    </ProtectedRoute>
  );
}
