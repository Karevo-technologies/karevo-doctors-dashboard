"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ScanPatientQrModal } from "@/components/dashboards/organization/ScanPatientQrModal";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Clock01Icon,
  Search01Icon,
  Task01Icon,
  CheckmarkCircle01Icon,
  ChevronRightIcon,
  InboxIcon,
  QrCodeScanIcon,
  Upload01Icon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { useAuth } from "@/context/AuthContext";
import { api, toActivityItem, type OrgActivityView, type OrgConsentView, type OrgSummaryView, type Page } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { toRecordRequest } from "@/lib/consents";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { OrgProfileCard } from "@/components/dashboards/organization/OrgProfileCard";
import { RequestCard } from "@/components/dashboards/organization/RequestCard";
import { ActivityLogItem } from "@/components/dashboards/shared/ActivityLogItem";
import { StatCard } from "@/components/dashboards/shared/StatCard";
import { EmptyState } from "@/components/common/EmptyState";
import { Card, CardContent } from "@/components/ui/card";

const QUICK_ACTIONS: { label: string; description: string; href: string; icon: IconSvgElement }[] = [
  {
    label: "Search for Patient",
    description: "Find a patient by K-ID number",
    href: "/dashboards/organization/search",
    icon: Search01Icon,
  },
  {
    label: "View Requests",
    description: "Track your sent access requests",
    href: "/dashboards/organization/requests",
    icon: Task01Icon,
  },
  {
    label: "Activity Log",
    description: "See recent account activity",
    href: "/dashboards/organization/activity",
    icon: Clock01Icon,
  },
];

export default function OrganizationDashboardPage() {
  const { org } = useAuth();
  const summary = useApi(useCallback(() => api<OrgSummaryView>("/org/summary"), []));
  const pending = useApi(
    useCallback(() => api<Page<OrgConsentView>>("/org/consent-requests", { query: { status: "pending", limit: 3 } }), []),
  );
  const activity = useApi(useCallback(() => api<Page<OrgActivityView>>("/org/activity", { query: { limit: 4 } }), []));
  const router = useRouter();
  const [scanOpen, setScanOpen] = useState(false);

  if (!org) return null;

  const s = summary.data;
  const recentActivity = (activity.data?.data ?? []).map(toActivityItem);
  const pendingRequests = (pending.data?.data ?? []).map(toRecordRequest);

  const cards = [
    { label: "Patients checked in now", value: s?.activeVisits ?? "–", tone: "neutral" as const, icon: QrCodeScanIcon },
    { label: "Pending requests", value: s?.pendingRequests ?? "–", tone: "pending" as const, icon: Clock01Icon },
    { label: "Active consents", value: s?.activeConsents ?? "–", tone: "approved" as const, icon: CheckmarkCircle01Icon },
    { label: "Records uploaded", value: s?.recordsUploaded ?? "–", tone: "neutral" as const, icon: Upload01Icon },
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <OrgProfileCard org={org} />

      <button
        type="button"
        onClick={() => setScanOpen(true)}
        className="flex w-full items-center gap-4 rounded-2xl bg-primary p-5 text-left text-primary-foreground transition-opacity hover:opacity-90"
      >
        <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-white/15">
          <HugeiconsIcon icon={QrCodeScanIcon} size={22} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-base font-semibold">Check in a patient</p>
          <p className="text-sm opacity-80">Scan the visit QR on their phone to open their records for 2 hours</p>
        </div>
        <HugeiconsIcon icon={ChevronRightIcon} size={18} className="shrink-0 opacity-80" />
      </button>

      <ScanPatientQrModal
        open={scanOpen}
        onClose={() => setScanOpen(false)}
        onVerified={(visit) => {
          setScanOpen(false);
          router.push(`/dashboards/organization/patients/${encodeURIComponent(visit.patient.karevoId)}`);
        }}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        {cards.map((card) => (
          <StatCard
            key={card.label}
            label={card.label}
            value={card.value}
            tone={card.tone}
            icon={<HugeiconsIcon icon={card.icon} size={18} />}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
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

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardContent>
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-foreground">Pending Requests</h2>
              <Link
                href="/dashboards/organization/requests"
                className="text-xs font-medium text-primary hover:underline"
              >
                View all
              </Link>
            </div>
            {pending.loading && !pending.data ? (
              <LoadingSpinner />
            ) : pendingRequests.length === 0 ? (
              <EmptyState
                icon={<HugeiconsIcon icon={InboxIcon} size={22} />}
                title="No pending requests"
                message="Search for a patient to send a record access request."
              />
            ) : (
              pendingRequests.map((request) => (
                <RequestCard key={request.id} request={request} compact />
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-foreground">Recent Activity</h2>
              <Link
                href="/dashboards/organization/activity"
                className="text-xs font-medium text-primary hover:underline"
              >
                View all
              </Link>
            </div>
            {activity.loading && !activity.data ? (
              <LoadingSpinner />
            ) : recentActivity.length === 0 ? (
              <EmptyState
                icon={<HugeiconsIcon icon={Clock01Icon} size={22} />}
                title="No activity yet"
                message="Start by searching for a patient."
              />
            ) : (
              recentActivity.map((item) => <ActivityLogItem key={item.id} item={item} />)
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
