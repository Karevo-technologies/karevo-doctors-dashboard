"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { Clock01Icon, InboxIcon, QrCodeScanIcon, Search01Icon, Task01Icon, Upload01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { EmptyState } from "@/components/common/EmptyState";
import { ActionCircle, initials, Panel, SummaryRow } from "@/components/common/kit";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { RequestCard } from "@/components/dashboards/organization/RequestCard";
import { ScanPatientQrModal } from "@/components/dashboards/organization/ScanPatientQrModal";
import { ActivityLogItem } from "@/components/dashboards/shared/ActivityLogItem";
import { VerifiedBadge } from "@/components/dashboards/shared/VerifiedBadge";
import { useAuth } from "@/context/AuthContext";
import { api, toActivityItem, type OrgActivityView, type OrgConsentView, type OrgSummaryView, type Page } from "@/lib/api";
import { toRecordRequest } from "@/lib/consents";
import { useApi } from "@/lib/useApi";

/** "Dr. Ada Obi" → "Ada" */
function firstName(name: string) {
  return name.replace(/^(Dr|Mrs|Mr|Ms|Miss|Prof|Nurse)\.?\s+/i, "").split(" ")[0] || initials(name);
}

/*
 * Laid out like the users app's Home: who you are, a row of one-word actions,
 * then calm panels with a few rows each. On desktop the figures sit beside them.
 */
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

  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-8 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="min-w-0 space-y-4">
        <section className="flex flex-col items-center pb-4 text-center lg:items-start lg:text-left">
          <p className="text-15 text-ink-soft">Welcome back, {firstName(org.authorisedPerson)}</p>
          <h1 className="mt-1 max-w-full text-[28px] leading-tight font-bold tracking-tight break-words text-ink sm:text-[38px]">
            {org.name}
            {org.verificationStatus === "verified" && <VerifiedBadge size={26} className="ml-2 inline-block align-[-0.12em]" />}
          </h1>

          <div className="mt-8 grid w-full max-w-md grid-cols-4 gap-2">
            <ActionCircle label="Check in" icon={QrCodeScanIcon} onClick={() => setScanOpen(true)} />
            <ActionCircle label="Find" icon={Search01Icon} href="/dashboards/organization/search" />
            <ActionCircle label="Upload" icon={Upload01Icon} href="/dashboards/organization/records" />
            <ActionCircle label="Requests" icon={Task01Icon} href="/dashboards/organization/requests" />
          </div>
        </section>

        <Panel title="Waiting for patients" seeAllHref="/dashboards/organization/requests">
          {pending.error ? (
            <p className="py-6 text-14 text-danger">{pending.error.display}</p>
          ) : pending.loading && !pending.data ? (
            <LoadingSpinner />
          ) : pendingRequests.length === 0 ? (
            <EmptyState
              icon={<HugeiconsIcon icon={InboxIcon} size={28} strokeWidth={1.6} />}
              title="No requests waiting"
              message="When you ask a patient for their records, it shows here until they answer."
            />
          ) : (
            pendingRequests.map((request) => <RequestCard key={request.id} request={request} compact />)
          )}
        </Panel>

        <Panel title="Recent activity" seeAllHref="/dashboards/organization/activity">
          {activity.error ? (
            <p className="py-6 text-14 text-danger">{activity.error.display}</p>
          ) : activity.loading && !activity.data ? (
            <LoadingSpinner />
          ) : recentActivity.length === 0 ? (
            <EmptyState
              icon={<HugeiconsIcon icon={Clock01Icon} size={28} strokeWidth={1.6} />}
              title="No activity yet"
              message="Check-ins, uploads and requests from your team will show here."
            />
          ) : (
            recentActivity.map((item) => <ActivityLogItem key={item.id} item={item} />)
          )}
        </Panel>
      </div>

      {/* Colour only where the state means something. */}
      <Panel title="At a glance">
        <SummaryRow label="Checked in now" value={s?.activeVisits ?? "–"} tone={s?.activeVisits ? "success" : undefined} />
        <SummaryRow label="Requests waiting" value={s?.pendingRequests ?? "–"} tone={s?.pendingRequests ? "warning" : undefined} />
        <SummaryRow label="Active access" value={s?.activeConsents ?? "–"} tone={s?.activeConsents ? "success" : undefined} />
        <SummaryRow label="Records uploaded" value={s?.recordsUploaded ?? "–"} />
      </Panel>

      <ScanPatientQrModal
        open={scanOpen}
        onClose={() => setScanOpen(false)}
        onVerified={(visit) => {
          setScanOpen(false);
          router.push(`/dashboards/organization/patients/${encodeURIComponent(visit.patient.karevoId)}`);
        }}
      />
    </div>
  );
}
