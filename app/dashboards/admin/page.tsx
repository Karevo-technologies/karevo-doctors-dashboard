"use client";

import { useCallback } from "react";
import { Settings01Icon, UserGroupIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { ChevronRightIcon } from "@hugeicons/core-free-icons";
import { Avatar, ListRow, PageIntro, Panel, SummaryRow } from "@/components/common/kit";
import { useAuth } from "@/context/AuthContext";
import { api, type MemberView } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { formatDateOnly } from "@/utils/formatDate";

const PAGES = [
  { label: "Settings", description: "Your organisation's registered details", href: "/dashboards/admin/settings", icon: Settings01Icon },
  { label: "Team", description: "Invite staff, and remove people who've left", href: "/dashboards/admin/team", icon: UserGroupIcon },
];

export default function AdminDashboardPage() {
  const { org } = useAuth();
  const members = useApi(useCallback(() => api<MemberView[]>("/org/members"), []));
  const count = (status: MemberView["status"]) => members.data?.filter((m) => m.status === status).length;

  if (!org) return null;
  const invited = count("invited");

  return (
    <div className="space-y-6">
      <PageIntro title="Admin" description={`Manage ${org.name} on Karevo.`} />
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-8 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Panel>
          {PAGES.map((page) => (
            <ListRow
              key={page.href}
              href={page.href}
              avatar={<Avatar icon={page.icon} tone="brand" />}
              title={page.label}
              detail={page.description}
              trailing={<HugeiconsIcon icon={ChevronRightIcon} size={18} strokeWidth={1.75} className="text-ink-soft" />}
            />
          ))}
        </Panel>
        <Panel title="Your team">
          <SummaryRow label="Active staff" value={count("active") ?? "–"} />
          <SummaryRow label="Invites waiting" value={invited ?? "–"} tone={invited ? "warning" : undefined} />
          <SummaryRow label="On Karevo since" value={<span className="text-15">{formatDateOnly(org.joinedDate)}</span>} />
        </Panel>
      </div>
    </div>
  );
}
