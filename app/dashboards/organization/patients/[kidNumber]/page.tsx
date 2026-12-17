"use client";

import { useCallback, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  File01Icon,
  UserSearch01Icon,
  Upload01Icon,
  QrCodeScanIcon,
  SquareLock02Icon,
} from "@hugeicons/core-free-icons";
import { UploadRecordModal } from "@/components/dashboards/organization/UploadRecordModal";
import { ScanPatientQrModal } from "@/components/dashboards/organization/ScanPatientQrModal";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { Card, CardContent } from "@/components/ui/card";
import { formatDate, formatDateOnly } from "@/utils/formatDate";
import { api, CATEGORY_LABEL, type PatientLookupView, type PatientRecordsView } from "@/lib/api";
import { useApi } from "@/lib/useApi";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

function timeOnly(iso: string) {
  return new Date(iso).toLocaleTimeString("en-NG", { hour: "numeric", minute: "2-digit", hour12: true });
}

export default function PatientProfilePage() {
  const params = useParams<{ kidNumber: string }>();
  const kidNumber = decodeURIComponent(params.kidNumber).trim().toUpperCase();
  const [uploadOpen, setUploadOpen] = useState(false);
  const [scanOpen, setScanOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);

  const lookupFetcher = useCallback(
    () => api<PatientLookupView>(`/org/patients/${encodeURIComponent(kidNumber)}`),
    [kidNumber],
  );
  const { data: patient, error: lookupError, loading: lookupLoading, reload: reloadLookup } = useApi(lookupFetcher);

  // Records are readable only during a visit grant or under an active consent.
  const hasAccess = !!patient && (!!patient.visitExpiresAt || patient.activeScopes.length > 0);
  const recordsFetcher = useCallback(
    () => api<PatientRecordsView>(`/org/patients/${encodeURIComponent(kidNumber)}/records`),
    [kidNumber],
  );
  const {
    data: recordsView,
    error: recordsError,
    loading: recordsLoading,
    reload: reloadRecords,
  } = useApi(hasAccess ? recordsFetcher : null);

  if (lookupLoading && !patient) return <LoadingSpinner />;

  if (!patient) {
    return (
      <div className="mx-auto max-w-2xl">
        <EmptyState
          icon={<HugeiconsIcon icon={UserSearch01Icon} size={22} />}
          title="Patient not found"
          message={
            lookupError && lookupError.status !== 404
              ? lookupError.display
              : "This Karevo ID doesn't match any patient. Check it reads like KV-1234-5678."
          }
          action={
            <Link href="/dashboards/organization/search">
              <Button variant="outline">Back to Search</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const handleVerified = () => {
    setScanOpen(false);
    reloadLookup();
    reloadRecords();
  };

  const records = recordsView?.records ?? [];

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Card className="rounded-2xl">
        <CardContent className="flex flex-wrap items-center gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
            {initials(patient.name)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-foreground">{patient.name}</p>
            <p className="font-mono text-sm text-muted-foreground">{patient.karevoId}</p>
          </div>
          {patient.visitExpiresAt ? (
            <Badge label={`Visit access until ${timeOnly(patient.visitExpiresAt)}`} variant="approved" />
          ) : patient.activeScopes.length > 0 ? (
            <Badge
              label={`Consent: ${patient.activeScopes.map((s) => CATEGORY_LABEL[s] ?? s).join(", ")}`}
              variant="approved"
            />
          ) : (
            <Badge label="No access" variant="neutral" />
          )}
        </CardContent>
      </Card>

      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-foreground">Health Records</h2>
        <Button className="h-auto rounded-full px-4 py-2.5" onClick={() => setUploadOpen(true)}>
          <HugeiconsIcon icon={Upload01Icon} size={16} />
          Upload Record
        </Button>
      </div>

      {!hasAccess || recordsError?.status === 403 ? (
        <Card className="rounded-2xl">
          <CardContent>
            <EmptyState
              icon={<HugeiconsIcon icon={SquareLock02Icon} size={22} />}
              title="Records are locked"
              message="Scan the patient's visit QR for 2 hours of access, or send a consent request."
              action={
                <Button className="h-auto rounded-full px-5 py-2.5" onClick={() => setScanOpen(true)}>
                  <HugeiconsIcon icon={QrCodeScanIcon} size={16} />
                  Scan Patient QR
                </Button>
              }
            />
          </CardContent>
        </Card>
      ) : recordsLoading && !recordsView ? (
        <LoadingSpinner />
      ) : recordsError ? (
        <Card className="rounded-2xl">
          <CardContent>
            <p className="text-sm text-destructive">{recordsError.display}</p>
          </CardContent>
        </Card>
      ) : records.length === 0 ? (
        <Card className="rounded-2xl">
          <CardContent>
            <EmptyState
              icon={<HugeiconsIcon icon={File01Icon} size={22} />}
              title="No records yet"
              message="Upload a record to add it to this patient's Karevo profile."
            />
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {records.map((record) => (
            <Card key={record.id} className="rounded-2xl">
              <CardContent className="flex flex-col gap-2">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-foreground">{record.title ?? record.type}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {record.issuedBy.name} · issued {formatDateOnly(record.issuedDate)}
                    </p>
                  </div>
                  <Badge label={record.type} variant="neutral" />
                </div>
                <p className="text-sm text-foreground">{record.summary}</p>
                {expanded === record.id && (
                  <div className="space-y-2 rounded-lg bg-muted/50 p-3 text-sm">
                    <p className="whitespace-pre-wrap text-foreground">{record.details}</p>
                    {record.notes && (
                      <p className="whitespace-pre-wrap text-xs text-muted-foreground">Notes: {record.notes}</p>
                    )}
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <p className="text-xs text-muted-foreground">Received {formatDate(record.receivedAt)}</p>
                  <button
                    type="button"
                    className="text-xs font-semibold text-primary hover:underline"
                    onClick={() => setExpanded(expanded === record.id ? null : record.id)}
                  >
                    {expanded === record.id ? "Hide details" : "View details"}
                  </button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <UploadRecordModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        kidNumber={patient.karevoId}
        onUploaded={() => {
          if (hasAccess) reloadRecords();
        }}
      />
      <ScanPatientQrModal
        open={scanOpen}
        onClose={() => setScanOpen(false)}
        expectedKidNumber={patient.karevoId}
        onVerified={handleVerified}
      />
    </div>
  );
}
