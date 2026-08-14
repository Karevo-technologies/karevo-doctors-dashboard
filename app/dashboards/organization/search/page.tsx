"use client";

import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { AlertCircleIcon, CheckmarkCircle01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { findPatientByKid, type PatientSearchResult } from "@/mock/patientData";
import { useOrgData } from "@/context/OrgDataContext";
import { PatientSearchBar } from "@/components/dashboards/organization/PatientSearchBar";
import { RequestForm } from "@/components/dashboards/organization/RequestForm";
import { Modal } from "@/components/common/Modal";
import { Badge, BADGE_VARIANT_CLASSES } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type SearchState = "idle" | "searching" | "found" | "not-found";

export default function OrganizationSearchPage() {
  const { submitRequest } = useOrgData();
  const [state, setState] = useState<SearchState>("idle");
  const [result, setResult] = useState<PatientSearchResult | null>(null);
  const [lastQuery, setLastQuery] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSearch = (kidNumber: string) => {
    setState("searching");
    setSubmitted(false);
    setLastQuery(kidNumber);
    // Simulated network delay for the mock search call
    setTimeout(() => {
      const patient = findPatientByKid(kidNumber);
      setResult(patient);
      setState(patient ? "found" : "not-found");
    }, 500);
  };

  const handleSubmitRequest = (recordType: string, reason: string) => {
    if (!result) return;
    setSubmitting(true);
    setTimeout(() => {
      submitRequest({
        kidNumber: result.kidNumber,
        patientName: `${result.firstName} ${result.lastName}`,
        recordType,
        reason,
      });
      setSubmitting(false);
      setFormOpen(false);
      setSubmitted(true);
    }, 600);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Find a Patient</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Search by K-ID number to request access to their records.
        </p>
      </div>

      <PatientSearchBar onSearch={handleSearch} loading={state === "searching"} />

      {state === "idle" && (
        <Card className="rounded-2xl">
          <CardContent>
            <EmptyState
              icon={<HugeiconsIcon icon={Search01Icon} size={22} />}
              title="Search for a patient"
              message="Enter a patient's K-ID number above to find their profile and request record access."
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
            {submitted ? (
              <p
                className={cn(
                  "rounded-full px-4 py-2.5 text-sm font-medium",
                  BADGE_VARIANT_CLASSES.approved
                )}
              >
                Request sent. The patient will be notified.
              </p>
            ) : (
              <Button onClick={() => setFormOpen(true)}>Send Record Request</Button>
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
                Check the number ({lastQuery}) and try again.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      <Modal open={formOpen} onClose={() => setFormOpen(false)} title="Send Record Request">
        <RequestForm
          submitting={submitting}
          onCancel={() => setFormOpen(false)}
          onSubmit={handleSubmitRequest}
        />
      </Modal>
    </div>
  );
}
