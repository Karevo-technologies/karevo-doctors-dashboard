"use client";

import type { RefObject } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { MoreHorizontalCircle01Icon, QrCodeScanIcon } from "@hugeicons/core-free-icons";
import { isActive, type NavItem } from "@/components/dashboards/shared/Sidebar";

const TAB = "flex flex-1 flex-col items-center justify-center gap-1 py-2 text-11 font-semibold";

function TabFace({ icon, label, active }: { icon: IconSvgElement; label: string; active: boolean }) {
  return (
    <>
      <span
        className={`flex h-8 w-12 items-center justify-center rounded-full transition-colors duration-200 ${
          active ? "bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-300" : "text-ink-soft"
        }`}
      >
        <HugeiconsIcon icon={icon} size={21} strokeWidth={active ? 2.2 : 1.7} />
      </span>
      <span className={active ? "text-brand-600 dark:text-brand-300" : "text-ink-soft"}>{label}</span>
    </>
  );
}

interface MobileNavProps {
  items: NavItem[];
  /** Pages in the "More" sheet; its tab shows as active on any of them. */
  moreItems: NavItem[];
  onCheckIn?: () => void;
  moreOpen: boolean;
  onMore: () => void;
  moreRef: RefObject<HTMLButtonElement | null>;
}

/** Floating tab bar on phones and tablets, with checking a patient in raised in the middle. */
export function MobileNav({ items, moreItems, onCheckIn, moreOpen, onMore, moreRef }: MobileNavProps) {
  const pathname = usePathname();
  const middle = Math.ceil((items.length + 1) / 2);
  const tab = (item: NavItem) => {
    const active = isActive(item, pathname);
    return (
      <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={TAB}>
        <TabFace icon={item.icon} label={item.tabLabel ?? item.label} active={active} />
      </Link>
    );
  };
  const onMorePage = moreItems.some((item) => isActive(item, pathname));

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 lg:hidden"
      style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
    >
      <nav
        aria-label="Main"
        className="pointer-events-auto relative mx-auto flex max-w-md items-stretch rounded-[28px] border border-cloud/80 bg-card/95 px-1 shadow-[0_8px_30px_rgba(21,18,43,0.12)] backdrop-blur-md dark:shadow-[0_8px_30px_rgba(0,0,0,0.5)]"
      >
        {items.slice(0, middle).map(tab)}
        {onCheckIn && (
          <div className="flex flex-1 flex-col items-center justify-end pb-2">
            <button
              type="button"
              onClick={onCheckIn}
              aria-label="Check in a patient"
              className="-mt-7 flex size-14 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg ring-4 shadow-brand-600/40 ring-paper transition-transform active:scale-95"
            >
              <HugeiconsIcon icon={QrCodeScanIcon} size={24} strokeWidth={2} />
            </button>
            <span aria-hidden className="mt-1 text-11 font-semibold text-brand-600 dark:text-brand-300">
              Check in
            </span>
          </div>
        )}
        {items.slice(middle).map(tab)}
        <button ref={moreRef} type="button" onClick={onMore} aria-haspopup="dialog" aria-expanded={moreOpen} aria-current={onMorePage ? "page" : undefined} className={TAB}>
          <TabFace icon={MoreHorizontalCircle01Icon} label="More" active={moreOpen || onMorePage} />
        </button>
      </nav>
    </div>
  );
}
