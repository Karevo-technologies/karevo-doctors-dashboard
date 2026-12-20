"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { Search01Icon } from "@hugeicons/core-free-icons";
import { Avatar } from "@/components/common/kit";
import { VerifiedBadge } from "@/components/dashboards/shared/VerifiedBadge";
import { ViewSwitcher } from "@/components/dashboards/shared/ViewSwitcher";
import { ThemeToggle } from "@/components/dashboards/shared/ThemeToggle";
import { useAuth } from "@/context/AuthContext";

interface NavbarProps {
  /** Page the search box and Ctrl K open; omitted when the role has no search page. */
  searchHref?: string;
}

/** Top bar. Phones: who's signed in and where. Desktop: patient search, view switcher, theme. */
export function Navbar({ searchHref }: NavbarProps) {
  const { org } = useAuth();
  const router = useRouter();
  const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPod|iPad/.test(navigator.userAgent);

  useEffect(() => {
    if (!searchHref) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        router.push(searchHref);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [searchHref, router]);

  return (
    <header className="sticky top-0 z-30 border-b border-cloud/70 bg-paper/85 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between gap-3 px-4 lg:px-8">
        {org && (
          <div className="flex min-w-0 items-center gap-3 lg:hidden">
            <Avatar name={org.authorisedPerson} tone="brand" className="size-10" />
            <div className="min-w-0">
              <p className="truncate text-12 leading-tight text-ink-soft">{org.authorisedPerson}</p>
              <p className="flex items-center gap-1.5 text-16 leading-tight font-semibold text-ink">
                <span className="truncate">{org.name}</span>
                {org.verificationStatus === "verified" && <VerifiedBadge size={16} className="shrink-0" />}
              </p>
            </div>
          </div>
        )}

        <div className="hidden min-w-0 flex-1 lg:block">
          {searchHref && (
            <Link
              href={searchHref}
              className="flex h-10 w-full max-w-sm items-center gap-2.5 rounded-full bg-muted px-4 text-14 text-ink-soft transition-colors hover:bg-cloud"
            >
              <HugeiconsIcon icon={Search01Icon} size={17} />
              <span className="flex-1">Find a patient</span>
              <kbd suppressHydrationWarning className="rounded-full bg-card px-2 py-0.5 font-sans text-11 font-semibold">
                {isMac ? "⌘K" : "Ctrl K"}
              </kbd>
            </Link>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <ViewSwitcher />
          <ThemeToggle />
          {org && (
            <div className="hidden items-center gap-3 pl-2 lg:flex">
              <div className="max-w-48 min-w-0 text-right">
                <p className="truncate text-13 font-semibold text-ink">{org.authorisedPerson}</p>
                <p className="flex items-center justify-end gap-1 text-12 text-ink-soft">
                  <span className="truncate">{org.name}</span>
                  {org.verificationStatus === "verified" && <VerifiedBadge size={14} className="shrink-0" />}
                </p>
              </div>
              <Avatar name={org.authorisedPerson} tone="brand" className="size-10" />
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
