"use client";

import { useRouter } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { UserSwitchIcon, ArrowDown01Icon, Building01Icon, Shield01Icon } from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { useAuth, type UserRole } from "@/context/AuthContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const VIEW_META: Record<UserRole, { label: string; icon: IconSvgElement; href: string }> = {
  organization: { label: "Organization", icon: Building01Icon, href: "/dashboards/organization" },
  admin: { label: "Admin", icon: Shield01Icon, href: "/dashboards/admin" },
};

// Lets a signed-in user preview both the organization and admin dashboards
export function ViewSwitcher() {
  const { role, switchRole, isOrgAdmin } = useAuth();
  const router = useRouter();

  const handleSelect = (nextRole: UserRole) => {
    switchRole(nextRole);
    if (nextRole !== role) {
      router.push(VIEW_META[nextRole].href);
    }
  };

  // Only organisation admins have an admin view to switch to.
  if (!isOrgAdmin) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-muted/50 px-2.5 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted sm:px-3">
        <HugeiconsIcon icon={UserSwitchIcon} size={14} />
        <span className="hidden sm:inline">Viewing as </span>
        {VIEW_META[role].label}
        <HugeiconsIcon icon={ArrowDown01Icon} size={12} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {(Object.keys(VIEW_META) as UserRole[]).map((r) => (
          <DropdownMenuItem key={r} onClick={() => handleSelect(r)}>
            <HugeiconsIcon icon={VIEW_META[r].icon} size={14} />
            {VIEW_META[r].label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
