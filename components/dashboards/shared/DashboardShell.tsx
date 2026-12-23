"use client";

import { Announcements } from "./Announcements";
import { BackupCodesReminder } from "./BackupCodesReminder";
import { TermsPrompt } from "./TermsPrompt";
import { useRef, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { ScanPatientQrModal } from "@/components/dashboards/organization/ScanPatientQrModal";
import { MobileNav } from "@/components/dashboards/shared/MobileNav";
import { MoreDrawer } from "@/components/dashboards/shared/MoreDrawer";
import { Navbar } from "@/components/dashboards/shared/Navbar";
import { Sidebar, type NavItem } from "@/components/dashboards/shared/Sidebar";

interface DashboardShellProps {
  /** Every page, for the desktop rail. Phones get the first few as tabs and the rest under "More". */
  items: NavItem[];
  dashboardLabel: string;
  /** How many items are tabs on a phone. */
  tabs: number;
  /** Adds the raised "Check in" button. Only verified organisations can check patients in. */
  checkIn?: boolean;
  searchHref?: string;
  children: ReactNode;
}

/**
 * The frame around every signed-in page, matching the users app: a rail on the
 * left on desktop, a floating tab bar with a "More" sheet on phones and tablets.
 */
export function DashboardShell({ items, dashboardLabel, tabs, checkIn = false, searchHref, children }: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuth();
  const [moreOpen, setMoreOpen] = useState(false);
  const [scanOpen, setScanOpen] = useState(false);
  const moreTab = useRef<HTMLButtonElement>(null);

  const signOut = async () => {
    setMoreOpen(false);
    await logout();
    router.replace("/auth/login");
  };

  const openScan = checkIn ? () => setScanOpen(true) : undefined;

  return (
    <div className="min-h-dvh bg-paper">
      <Sidebar items={items} dashboardLabel={dashboardLabel} onCheckIn={openScan} onSignOut={signOut} />
      <MobileNav
        items={items.slice(0, tabs)}
        moreItems={items.slice(tabs)}
        onCheckIn={openScan}
        moreOpen={moreOpen}
        onMore={() => setMoreOpen((v) => !v)}
        moreRef={moreTab}
      />
      <MoreDrawer open={moreOpen} onClose={() => setMoreOpen(false)} items={items.slice(tabs)} onSignOut={signOut} returnFocusTo={moreTab} />

      {/* lg:pl-64 makes room for the rail; pb-32 keeps content clear of the floating bar. */}
      <div className="pb-32 lg:pb-0 lg:pl-64">
        <Navbar searchHref={searchHref} />
        <main className="mx-auto max-w-6xl px-4 pt-5 pb-6 lg:p-8">
          <Announcements />
          <BackupCodesReminder />
          {children}
        </main>
      </div>

      <TermsPrompt />

      {checkIn && (
        <ScanPatientQrModal
          open={scanOpen}
          onClose={() => setScanOpen(false)}
          onVerified={(visit) => {
            setScanOpen(false);
            const target = `/dashboards/organization/patients/${encodeURIComponent(visit.patient.karevoId)}`;
            // Already on their page: load it again so their records unlock.
            if (pathname === target) window.location.reload();
            else router.push(target);
          }}
        />
      )}
    </div>
  );
}
