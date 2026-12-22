"use client";

import { useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { File01Icon, SquareLock02Icon } from "@hugeicons/core-free-icons";
import { PatientRecordList } from "@/components/dashboards/organization/PatientRecordList";
import { Badge } from "@/components/common/Badge";
import { EmptyState } from "@/components/common/EmptyState";
import { Button } from "@/components/common/Button";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { Alert, Avatar, BackButton } from "@/components/common/kit";
import { Card, CardContent } from "@/components/ui/card";
import { formatDate } from "@/utils/formatDate";
import { api, CATEGORY_LABEL, type OrgConsentView, type PatientRecordsView } from "@/lib/api";
import { useApi } from "@/lib/useApi";

const BACK = (
  <Link href="/dashboards/organization/requests">
    <Button variant="outline">Back to Requests</Button>
  </Link>
);

export default function OrganizationRecordViewPage() {
  const { requestId } = useParams<{ requestId: string }>();

  const consentFetcher = useCallback(
    () => api<OrgConsentView>(`/org/consent-requests/${encodeURIComponent(requestId)}`),
    [requestId],
  );
  const { data: consent, error: consentError, loading: consentLoading } = useApi(consentFetcher);

  const live = consent?.status === "active" && !!consent.expiresAt && new Date(consent.expiresAt) > new Date();
  const recordsFetcher = useCallback(
    () => api<PatientRecordsView>(`/org/consent-requests/${encodeURIComponent(requestId)}/records`),
    [requestId],
  );
  // Every read is audited server-side; only fetch while the consent is live.
  const { data: recordsView, error: recordsError, loading: recordsLoading } = useApi(
    live ? recordsFetcher : null,
  );

  if (consentLoading) return <LoadingSpinner />;

  if (!consent || !live) {
    const message = !consent
      ? (consentError?.display ?? "This request couldn't be found.")
      : consent.status === "pending"
        ? "The patient hasn't responded to this request yet."
        : consent.status === "declined"
          ? `The patient declined this request.${consent.note ? ` “${consent.note}”` : ""}`
          : consent.status === "revoked"
            ? `The patient revoked access.${consent.note ? ` “${consent.note}”` : ""}`
            : "Access under this request has expired.";
    return (
      <div className="max-w-3xl">
        <EmptyState
          icon={<HugeiconsIcon icon={SquareLock02Icon} size={22} />}
          title="These records are not available"
          message={message}
          action={BACK}
        />
      </div>
    );
  }

  const records = recordsView?.records ?? [];

  return (
    <div className="max-w-3xl space-y-6">
      <BackButton href="/dashboards/organization/requests" label="Back to requests" />
      <Card>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-4">
              <Avatar name={consent.patient.name} tone="brand" className="size-14" />
              <div className="min-w-0">
                <h1 className="text-xl font-bold tracking-tight break-words text-ink">{consent.patient.name}</h1>
                <p className="text-14 text-ink-soft tabular-nums">{consent.patient.karevoId}</p>
              </div>
            </div>
            <Badge label={`Access until ${formatDate(consent.expiresAt)}`} variant="approved" />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {consent.scope.map((s) => (
              <Badge key={s} label={CATEGORY_LABEL[s] ?? s} variant="viewed" />
            ))}
          </div>
          <p className="text-sm text-muted-foreground">{consent.purpose}</p>
          <p className="text-xs text-muted-foreground">
            Approved {formatDate(consent.resolvedAt)} for {consent.grantedDays} days
            {consent.grantedDays !== consent.requestedDays && ` (requested ${consent.requestedDays})`}
          </p>
        </CardContent>
      </Card>

      {recordsLoading && !recordsView ? (
        <LoadingSpinner />
      ) : recordsError ? (
        <Alert>{recordsError.display}</Alert>
      ) : records.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={<HugeiconsIcon icon={File01Icon} size={22} />}
              title="No matching records"
              message="The patient has no records in the categories this request covers yet."
            />
          </CardContent>
        </Card>
      ) : (
        <PatientRecordList records={records} patient={consent.patient} />
      )}
    </div>
  );
}
