"use client";

import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Settings01Icon,
  UserGroupIcon,
  Clock01Icon,
  ChevronRightIcon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { useCallback } from "react";
import { useAuth } from "@/context/AuthContext";
import { api, type MemberView } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { OrgProfileCard } from "@/components/dashboards/organization/OrgProfileCard";
import { Card, CardContent } from "@/components/ui/card";
import { StatCard } from "@/components/dashboards/shared/StatCard";
import { formatDateOnly } from "@/utils/formatDate";

const QUICK_ACTIONS: { label: string; description: string; href: string; icon: IconSvgElement }[] = [
  {
    label: "Organisation Settings",
    description: "Update your organisation's registered details",
    href: "/dashboards/admin/settings",
    icon: Settings01Icon,
  },
  {
    label: "Manage Team",
    description: "Invite or remove staff with admin access",
    href: "/dashboards/admin/team",
    icon: UserGroupIcon,
  },
];

export default function AdminDashboardPage() {
  const { org } = useAuth();
  const members = useApi(useCallback(() => api<MemberView[]>("/org/members"), []));
  const activeCount = members.data?.filter((m) => m.status === "active").length;

  if (!org) return null;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <OrgProfileCard org={org} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <StatCard
          label="Team Members"
          value={activeCount ?? "–"}
          tone="neutral"
          icon={<HugeiconsIcon icon={UserGroupIcon} size={18} />}
        />
        <StatCard
          label="Member Since"
          value={formatDateOnly(org.joinedDate)}
          tone="approved"
          icon={<HugeiconsIcon icon={Clock01Icon} size={18} />}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {QUICK_ACTIONS.map((action) => (
          <Link key={action.href} href={action.href}>
            <Card className="rounded-2xl transition-colors hover:border-primary/30">
              <CardContent className="flex items-center gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
                  <HugeiconsIcon icon={action.icon} size={18} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-foreground">{action.label}</p>
                  <p className="truncate text-xs text-muted-foreground">{action.description}</p>
                </div>
                <HugeiconsIcon
                  icon={ChevronRightIcon}
                  size={16}
                  className="shrink-0 text-muted-foreground"
                />
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
