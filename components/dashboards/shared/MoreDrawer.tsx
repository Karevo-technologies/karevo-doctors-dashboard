"use client";

import { useEffect, useRef, useState, type PointerEvent, type RefObject } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { Building01Icon, ChevronRightIcon, Logout03Icon, Shield01Icon } from "@hugeicons/core-free-icons";
import { Avatar } from "@/components/common/kit";
import { Button } from "@/components/ui/button";
import type { NavItem } from "@/components/dashboards/shared/Sidebar";
import { VerifiedBadge } from "@/components/dashboards/shared/VerifiedBadge";
import { useAuth } from "@/context/AuthContext";

/** Drag the sheet down past this many px (or flick it) to close. */
const CLOSE_DISTANCE = 120;

interface MoreDrawerProps {
  open: boolean;
  onClose: () => void;
  items: NavItem[];
  onSignOut: () => void;
  /** Element to refocus after closing (the More tab). */
  returnFocusTo: RefObject<HTMLElement | null>;
}

/**
 * Bottom sheet behind the phone "More" tab. Stays mounted so it can slide in and
 * out; when closed it is `inert` (no focus, no clicks, hidden from screen readers).
 */
export function MoreDrawer({ open, onClose, items, onSignOut, returnFocusTo }: MoreDrawerProps) {
  const { org, member, isOrgAdmin, switchRole } = useAuth();
  const inAdmin = usePathname()?.startsWith("/dashboards/admin") ?? false;
  const sheet = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  const [dragY, setDragY] = useState(0);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{ startY: number; startT: number } | null>(null);

  useEffect(() => {
    close.current = onClose;
  }, [onClose]);

  // Esc to close, lock page scroll, keep focus inside, then put it back.
  useEffect(() => {
    if (!open) return;
    const returnTo = returnFocusTo.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusables = () => [...(sheet.current?.querySelectorAll<HTMLElement>("button, a[href]") ?? [])];
    const timer = window.setTimeout(() => focusables()[0]?.focus(), 50);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close.current();
      }
      if (e.key !== "Tab") return;
      const all = focusables();
      const edge = e.shiftKey ? all[0] : all[all.length - 1];
      if (document.activeElement === edge) {
        e.preventDefault();
        (e.shiftKey ? all[all.length - 1] : all[0])?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      returnTo?.focus();
    };
  }, [open, returnFocusTo]);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    drag.current = { startY: e.clientY, startT: e.timeStamp };
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (drag.current) setDragY(Math.max(0, e.clientY - drag.current.startY));
  };
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const distance = Math.max(0, e.clientY - drag.current.startY);
    const speed = distance / Math.max(1, e.timeStamp - drag.current.startT); // px per ms
    drag.current = null;
    setDragY(0);
    setDragging(false);
    if (distance > CLOSE_DISTANCE || speed > 0.6) onClose();
  };

  return (
    <div className="lg:hidden" inert={!open} aria-hidden={!open}>
      <div
        onClick={onClose}
        className={`fixed inset-0 z-50 bg-brand-950/40 transition-opacity duration-300 dark:bg-black/60 ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />
      <div
        ref={sheet}
        role="dialog"
        aria-modal="true"
        aria-label="More"
        className={`fixed inset-x-0 bottom-0 z-50 mx-auto max-h-[88dvh] max-w-md overflow-y-auto rounded-t-[28px] bg-paper shadow-[0_-12px_40px_-12px_rgba(21,18,43,0.35)] motion-reduce:transition-none ${
          dragging ? "" : "transition-[transform,visibility] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]"
        } ${open ? "" : "invisible"}`}
        style={{ transform: open ? `translateY(${dragY}px)` : "translateY(100%)", paddingBottom: "max(1.25rem, env(safe-area-inset-bottom))" }}
      >
        <div
          className="sticky top-0 z-10 flex cursor-grab touch-none justify-center bg-paper pt-3 pb-3 active:cursor-grabbing"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <span className="h-1.5 w-10 rounded-full bg-cloud" />
        </div>

        <div className="space-y-4 px-4">
          <div className="flex items-center gap-4 rounded-[24px] bg-card p-4 shadow-[0_4px_16px_-8px_rgba(21,18,43,0.15)]">
            <Avatar name={member?.name} tone="brand" className="size-12" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-16 font-semibold text-ink">{member?.name}</p>
              <p className="flex items-center gap-1.5 text-13 text-ink-soft">
                <span className="truncate">{org?.name}</span>
                {org?.verificationStatus === "verified" && <VerifiedBadge size={15} className="shrink-0" />}
              </p>
            </div>
          </div>

          {(items.length > 0 || isOrgAdmin) && (
            <ul className="divide-y divide-cloud rounded-[24px] bg-card px-4">
              {items.map((item) => (
                <Row key={item.href} href={item.href} icon={item.icon} label={item.label} description={item.description} onClick={onClose} />
              ))}
              {isOrgAdmin && (
                <Row
                  href={inAdmin ? "/dashboards/organization" : "/dashboards/admin"}
                  icon={inAdmin ? Building01Icon : Shield01Icon}
                  label={inAdmin ? "Organisation view" : "Admin view"}
                  description={inAdmin ? "Patients, records and requests" : "Settings and your team"}
                  onClick={() => {
                    switchRole(inAdmin ? "organization" : "admin");
                    onClose();
                  }}
                />
              )}
            </ul>
          )}

          <Button variant="destructive" className="h-12 w-full" onClick={onSignOut}>
            <HugeiconsIcon icon={Logout03Icon} size={18} />
            Log out
          </Button>
        </div>
      </div>
    </div>
  );
}

function Row({ href, icon, label, description, onClick }: { href: string; icon: IconSvgElement; label: string; description?: string; onClick: () => void }) {
  return (
    <li>
      <Link href={href} onClick={onClick} className="flex w-full items-center gap-4 rounded-xl py-3 outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
        <Avatar icon={icon} className="size-10" />
        <span className="min-w-0 flex-1">
          <span className="block text-15 font-medium text-ink">{label}</span>
          {description && <span className="block truncate text-13 text-ink-soft">{description}</span>}
        </span>
        <HugeiconsIcon icon={ChevronRightIcon} size={18} strokeWidth={1.75} className="shrink-0 text-ink-soft" />
      </Link>
    </li>
  );
}
