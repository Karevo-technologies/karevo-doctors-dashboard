"use client";

import { useState } from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  AlertCircleIcon,
  CheckmarkCircle01Icon,
  Search01Icon,
  Upload01Icon,
  InboxIcon,
} from "@hugeicons/core-free-icons";
import type { PatientSearchResult } from "@/mock/patientData";
import { useOrgData } from "@/context/OrgDataContext";
import { PatientSearchBar } from "@/components/dashboards/organization/PatientSearchBar";
import { UploadRecordModal } from "@/components/dashboards/organization/UploadRecordModal";
import { Badge, BADGE_VARIANT_CLASSES } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { Card, CardContent } from "@/components/ui/card";
import { formatDate } from "@/utils/formatDate";
import { cn } from "@/lib/utils";

type SearchState = "idle" | "searching" | "found" | "not-found";

export default function UploadRecordsPage() {
  const { findPatient, patientRecords } = useOrgData();
  const [state, setState] = useState<SearchState>("idle");
  const [result, setResult] = useState<PatientSearchResult | null>(null);
  const [lastQuery, setLastQuery] = useState("");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [justUploaded, setJustUploaded] = useState(false);

  const handleSearch = (kidNumber: string) => {
    setState("searching");
    setJustUploaded(false);
    setLastQuery(kidNumber);
    // Simulated network delay for the mock search call
    setTimeout(() => {
      const patient = findPatient(kidNumber);
      setResult(patient);
      setState(patient ? "found" : "not-found");
    }, 500);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Upload Records</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Find a patient by K-ID number to upload a record directly to their profile.
        </p>
      </div>

      <PatientSearchBar onSearch={handleSearch} loading={state === "searching"} />

      {state === "idle" && (
        <Card className="rounded-2xl">
          <CardContent>
            <EmptyState
              icon={<HugeiconsIcon icon={Search01Icon} size={22} />}
              title="Search for a patient"
              message="Enter a patient's K-ID number above to upload a record to their profile."
            />
          </CardContent>
        </Card>
      )}

      {state === "found" && result && (
        <Card className="rounded-2xl">
          <CardContent className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                  {result.firstName[0]}
                  {result.lastName[0]}
                </div>
                <div>
                  <p className="font-semibold text-foreground">
                    {result.firstName} {result.lastName}
                  </p>
                  <p className="text-sm text-muted-foreground">{result.kidNumber}</p>
                </div>
              </div>
              <Badge
                label="Found"
                variant="approved"
                icon={<HugeiconsIcon icon={CheckmarkCircle01Icon} size={12} />}
              />
            </div>
            {justUploaded ? (
              <p
                className={cn(
                  "rounded-full px-4 py-2.5 text-sm font-medium",
                  BADGE_VARIANT_CLASSES.approved
                )}
              >
                Record uploaded to this patient&apos;s profile.
              </p>
            ) : (
              <div className="flex flex-wrap gap-3">
                <Button onClick={() => setUploadOpen(true)}>
                  <HugeiconsIcon icon={Upload01Icon} size={16} />
                  Upload Record
                </Button>
                <Link href={`/dashboards/organization/patients/${result.kidNumber}`}>
                  <Button variant="outline">View Profile</Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {state === "not-found" && (
        <Card className="rounded-2xl">
          <CardContent className="flex items-start gap-3">
            <div
              className={cn(
                "flex size-9 shrink-0 items-center justify-center rounded-full",
                BADGE_VARIANT_CLASSES.declined
              )}
            >
              <HugeiconsIcon icon={AlertCircleIcon} size={17} />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">
                No patient found with this K-ID number
              </p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Check the number ({lastQuery}) and try again, or add them from Find a Patient.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-foreground">Recently Uploaded</h2>
        {patientRecords.length === 0 ? (
          <Card className="rounded-2xl">
            <CardContent>
              <EmptyState
                icon={<HugeiconsIcon icon={InboxIcon} size={22} />}
                title="No records uploaded yet"
                message="Records you upload for patients will appear here."
              />
            </CardContent>
          </Card>
        ) : (
          patientRecords.map((record) => {
            const patient = findPatient(record.kidNumber);
            return (
              <Link
                key={record.id}
                href={`/dashboards/organization/patients/${record.kidNumber}`}
                className="block"
              >
                <Card className="rounded-2xl transition-colors hover:border-primary/30">
                  <CardContent className="flex flex-col gap-2">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-foreground">{record.title}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {patient ? `${patient.firstName} ${patient.lastName} · ` : ""}
                          {record.kidNumber}
                        </p>
                      </div>
                      <Badge label={record.recordType} variant="neutral" />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {record.fileName} · Uploaded {formatDate(record.uploadedAt)}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            );
          })
        )}
      </div>

      {result && (
        <UploadRecordModal
          open={uploadOpen}
          onClose={() => setUploadOpen(false)}
          kidNumber={result.kidNumber}
          onUploaded={() => {
            setUploadOpen(false);
            setJustUploaded(true);
          }}
        />
      )}
    </div>
  );
}
