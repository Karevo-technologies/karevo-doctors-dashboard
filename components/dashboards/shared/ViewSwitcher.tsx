"use client";

import { usePathname, useRouter } from "next/navigation";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { ArrowDown01Icon, Building01Icon, Shield01Icon } from "@hugeicons/core-free-icons";
import { useAuth, type UserRole } from "@/context/AuthContext";
import { buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

const VIEW_META: Record<UserRole, { label: string; icon: IconSvgElement; href: string }> = {
  organization: { label: "Organisation view", icon: Building01Icon, href: "/dashboards/organization" },
  admin: { label: "Admin view", icon: Shield01Icon, href: "/dashboards/admin" },
};

/** Lets organisation admins move between the two dashboards. Phones have this in the "More" sheet. */
export function ViewSwitcher() {
  const { switchRole, isOrgAdmin } = useAuth();
  const router = useRouter();
  // From the address, so it's right after a reload too.
  const view: UserRole = usePathname()?.startsWith("/dashboards/admin") ? "admin" : "organization";

  if (!isOrgAdmin) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={cn(buttonVariants({ variant: "secondary", size: "sm" }), "hidden lg:inline-flex")}>
        <HugeiconsIcon icon={VIEW_META[view].icon} size={16} />
        {VIEW_META[view].label}
        <HugeiconsIcon icon={ArrowDown01Icon} size={14} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {(Object.keys(VIEW_META) as UserRole[]).map((r) => (
          <DropdownMenuItem
            key={r}
            onClick={() => {
              switchRole(r);
              if (r !== view) router.push(VIEW_META[r].href);
            }}
          >
            <HugeiconsIcon icon={VIEW_META[r].icon} size={18} />
            {VIEW_META[r].label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
