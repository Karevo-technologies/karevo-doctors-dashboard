"use client";

import { useState } from "react";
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
import { useOrgData } from "@/context/OrgDataContext";
import { UploadRecordModal } from "@/components/dashboards/organization/UploadRecordModal";
import { ScanPatientQrModal } from "@/components/dashboards/organization/ScanPatientQrModal";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { Card, CardContent } from "@/components/ui/card";
import { formatDate } from "@/utils/formatDate";

export default function PatientProfilePage() {
  const params = useParams<{ kidNumber: string }>();
  const kidNumber = decodeURIComponent(params.kidNumber);
  const { findPatient, getPatientRecords, grantRecordAccess } = useOrgData();
  const [uploadOpen, setUploadOpen] = useState(false);
  const [scanOpen, setScanOpen] = useState(false);
  // Access is per-visit, not persisted — the patient has to share their QR again next time.
  const [accessGranted, setAccessGranted] = useState(false);

  const patient = findPatient(kidNumber);
  const records = getPatientRecords(kidNumber);

  if (!patient) {
    return (
      <div className="mx-auto max-w-2xl">
        <EmptyState
          icon={<HugeiconsIcon icon={UserSearch01Icon} size={22} />}
          title="Patient not found"
          message="This K-ID number doesn't match any patient on record."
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
    setAccessGranted(true);
    grantRecordAccess(patient.kidNumber, `${patient.firstName} ${patient.lastName}`);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Card className="rounded-2xl">
        <CardContent className="flex items-center gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
            {patient.firstName[0]}
            {patient.lastName[0]}
          </div>
          <div>
            <p className="font-semibold text-foreground">
              {patient.firstName} {patient.lastName}
            </p>
            <p className="text-sm text-muted-foreground">{patient.kidNumber}</p>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-foreground">Uploaded Records</h2>
        <Button className="h-auto rounded-full px-4 py-2.5" onClick={() => setUploadOpen(true)}>
          <HugeiconsIcon icon={Upload01Icon} size={16} />
          Upload Record
        </Button>
      </div>

      {!accessGranted ? (
        <Card className="rounded-2xl">
          <CardContent>
            <EmptyState
              icon={<HugeiconsIcon icon={SquareLock02Icon} size={22} />}
              title="Records are locked"
              message="Ask the patient to share their QR code so you can scan it and view their uploaded records."
              action={
                <Button className="h-auto rounded-full px-5 py-2.5" onClick={() => setScanOpen(true)}>
                  <HugeiconsIcon icon={QrCodeScanIcon} size={16} />
                  Scan Patient QR
                </Button>
              }
            />
          </CardContent>
        </Card>
      ) : records.length === 0 ? (
        <Card className="rounded-2xl">
          <CardContent>
            <EmptyState
              icon={<HugeiconsIcon icon={File01Icon} size={22} />}
              title="No records uploaded yet"
              message="Upload a file to add it directly to this patient's record list."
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
                    <p className="truncate font-semibold text-foreground">{record.title}</p>
                    <p className="truncate text-xs text-muted-foreground">{record.fileName}</p>
                  </div>
                  <Badge label={record.recordType} variant="neutral" />
                </div>
                {record.notes && <p className="text-sm text-foreground">{record.notes}</p>}
                <p className="text-xs text-muted-foreground">
                  Uploaded {formatDate(record.uploadedAt)}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <UploadRecordModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        kidNumber={patient.kidNumber}
      />
      <ScanPatientQrModal
        open={scanOpen}
        onClose={() => setScanOpen(false)}
        expectedKidNumber={patient.kidNumber}
        onVerified={handleVerified}
      />
    </div>
  );
}
