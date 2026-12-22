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
import { Alert, Avatar, BackButton } from "@/components/common/kit";
import { Card, CardContent } from "@/components/ui/card";
import { PatientRecordList } from "@/components/dashboards/organization/PatientRecordList";
import { api, CATEGORY_LABEL, type PatientLookupView, type PatientRecordsView } from "@/lib/api";
import { useApi } from "@/lib/useApi";

function timeOnly(iso: string) {
  return new Date(iso).toLocaleTimeString("en-NG", { hour: "numeric", minute: "2-digit", hour12: true });
}

export default function PatientProfilePage() {
  const params = useParams<{ kidNumber: string }>();
  const kidNumber = decodeURIComponent(params.kidNumber).trim().toUpperCase();
  const [uploadOpen, setUploadOpen] = useState(false);
  const [scanOpen, setScanOpen] = useState(false);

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
      <div className="max-w-3xl">
        <EmptyState
          icon={<HugeiconsIcon icon={UserSearch01Icon} size={22} />}
          title="Patient not found"
          message={
            lookupError && lookupError.status !== 404
              ? lookupError.display
              : "This Karevo ID doesn't match any patient. Check it reads like KV-1234-5678-9012."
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
    <div className="max-w-3xl space-y-6">
      <BackButton href="/dashboards/organization/search" label="Back to patient search" />
      <Card>
        <CardContent className="flex flex-wrap items-center gap-4">
          <Avatar name={patient.name} tone="brand" className="size-14" />
          <div className="min-w-0 flex-1 basis-44">
            <h1 className="text-xl font-bold tracking-tight break-words text-ink">{patient.name}</h1>
            <p className="text-14 text-ink-soft tabular-nums">{patient.karevoId}</p>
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
        <h2 className="text-18 font-bold tracking-tight text-ink">Health records</h2>
        <Button onClick={() => setUploadOpen(true)}>
          <HugeiconsIcon icon={Upload01Icon} size={16} />
          Upload Record
        </Button>
      </div>

      {!hasAccess || recordsError?.status === 403 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={<HugeiconsIcon icon={SquareLock02Icon} size={22} />}
              title="Records are locked"
              message="Scan the patient's visit QR for 2 hours of access, or send a consent request."
              action={
                <Button onClick={() => setScanOpen(true)}>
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
        <Alert>{recordsError.display}</Alert>
      ) : records.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={<HugeiconsIcon icon={File01Icon} size={22} />}
              title="No records yet"
              message="Upload a record to add it to this patient's Karevo profile."
            />
          </CardContent>
        </Card>
      ) : (
        <PatientRecordList records={records} patient={{ karevoId: patient.karevoId, name: patient.name }} />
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
