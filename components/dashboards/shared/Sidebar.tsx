"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { Logout03Icon, QrCodeScanIcon } from "@hugeicons/core-free-icons";
import logoMark from "@/assets/logo-mark.png";
import { Button } from "@/components/ui/button";

export interface NavItem {
  href: string;
  label: string;
  /** One word for the phone tab bar; defaults to the label. */
  tabLabel?: string;
  /** Shown under the label in the "More" sheet. */
  description?: string;
  icon: IconSvgElement;
  /** Require an exact path match instead of a prefix match: set on a dashboard's home item. */
  exact?: boolean;
}

export function isActive(item: NavItem, pathname: string | null) {
  if (pathname === item.href) return true;
  return !item.exact && !!pathname?.startsWith(`${item.href}/`);
}

interface SidebarProps {
  items: NavItem[];
  /** Shown under the wordmark, e.g. "Organisation" */
  dashboardLabel: string;
  onCheckIn?: () => void;
  onSignOut: () => void;
}

/** Desktop navigation. Phones and tablets use MobileNav instead. */
export function Sidebar({ items, dashboardLabel, onCheckIn, onSignOut }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-cloud bg-card lg:flex">
      <div className="flex h-16 shrink-0 items-center gap-2.5 px-6">
        <Image src={logoMark} alt="" width={28} height={28} className="size-7 object-contain dark:brightness-0 dark:invert" />
        <span className="font-heading text-lg font-bold text-ink">Karevo</span>
        <span className="truncate rounded-full bg-brand-50 px-2 py-0.5 text-11 font-semibold text-brand-700 dark:bg-brand-950 dark:text-brand-300">
          {dashboardLabel}
        </span>
      </div>

      <nav aria-label="Main" className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-3">
        {items.map((item) => {
          const active = isActive(item, pathname);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-14 font-semibold transition-colors ${
                active ? "bg-brand-50 text-brand-700 dark:bg-brand-950/50 dark:text-brand-300" : "text-ink-soft hover:bg-muted hover:text-ink"
              }`}
            >
              <HugeiconsIcon icon={item.icon} size={20} strokeWidth={active ? 2.2 : 1.75} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-1 p-3">
        <button
          type="button"
          onClick={onSignOut}
          className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-14 font-semibold text-ink-soft transition-colors hover:bg-muted hover:text-ink"
        >
          <HugeiconsIcon icon={Logout03Icon} size={20} strokeWidth={1.75} />
          Log out
        </button>
        {onCheckIn && (
          <Button onClick={onCheckIn} className="h-12 w-full rounded-2xl">
            <HugeiconsIcon icon={QrCodeScanIcon} size={18} strokeWidth={2} />
            Check in a patient
          </Button>
        )}
      </div>
    </aside>
  );
}
