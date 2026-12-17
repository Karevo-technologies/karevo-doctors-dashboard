"use client";

import { useState } from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  AlertCircleIcon,
  CheckmarkCircle01Icon,
  Search01Icon,
  UserAdd01Icon,
} from "@hugeicons/core-free-icons";
import type { PatientSearchResult } from "@/mock/patientData";
import { PatientSearchBar } from "@/components/dashboards/organization/PatientSearchBar";
import { RequestForm } from "@/components/dashboards/organization/RequestForm";
import { AddPatientModal } from "@/components/dashboards/organization/AddPatientModal";
import { Modal } from "@/components/common/Modal";
import { Badge, BADGE_VARIANT_CLASSES } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { api, ApiError, type OrgConsentView, type PatientLookupView, type ShareCategory } from "@/lib/api";

type SearchState = "idle" | "searching" | "found" | "not-found";

export default function OrganizationSearchPage() {
  const [requestError, setRequestError] = useState("");
  const [state, setState] = useState<SearchState>("idle");
  const [result, setResult] = useState<PatientSearchResult | null>(null);
  const [lastQuery, setLastQuery] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [addPatientOpen, setAddPatientOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSearch = async (raw: string) => {
    const kidNumber = raw.trim().toUpperCase();
    setState("searching");
    setSubmitted(false);
    setLastQuery(kidNumber);
    try {
      const p = await api<PatientLookupView>(`/org/patients/${encodeURIComponent(kidNumber)}`);
      const [firstName, ...rest] = p.name.split(/\s+/);
      setResult({ kidNumber: p.karevoId, firstName, lastName: rest.join(" "), profileExists: true });
      setState("found");
    } catch (err) {
      setResult(null);
      setState("not-found");
      if (!(err instanceof ApiError) || err.status !== 404) console.warn(err);
    }
  };

  const handlePatientCreated = (patient: PatientSearchResult) => {
    setResult(patient);
    setLastQuery(patient.kidNumber);
    setSubmitted(false);
    setState("found");
  };

  const handleSubmitRequest = async (scope: ShareCategory[], requestedDays: number, purpose: string) => {
    if (!result) return;
    setSubmitting(true);
    setRequestError("");
    try {
      await api<OrgConsentView>("/org/consent-requests", {
        method: "POST",
        body: { karevoId: result.kidNumber, scope, purpose, requestedDays },
      });
      setFormOpen(false);
      setSubmitted(true);
    } catch (err) {
      setRequestError(err instanceof ApiError ? err.display : "Couldn't send the request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Find a Patient</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Search by K-ID number to request access to their records.
          </p>
        </div>
        <Button
          variant="outline"
          className="h-auto shrink-0 rounded-full px-4 py-2.5"
          onClick={() => setAddPatientOpen(true)}
        >
          <HugeiconsIcon icon={UserAdd01Icon} size={16} />
          Add Patient
        </Button>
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
              <div className="flex flex-wrap gap-3">
                <Button onClick={() => setFormOpen(true)}>Send Record Request</Button>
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
          <CardContent className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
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
                  Check the number ({lastQuery}) and try again, or add them as a new patient.
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              className="h-auto shrink-0 rounded-full px-4 py-2.5"
              onClick={() => setAddPatientOpen(true)}
            >
              Add Patient
            </Button>
          </CardContent>
        </Card>
      )}

      <Modal open={formOpen} onClose={() => setFormOpen(false)} title="Send Record Request">
        <RequestForm
          submitting={submitting}
          error={requestError}
          onCancel={() => setFormOpen(false)}
          onSubmit={handleSubmitRequest}
        />
      </Modal>

      <AddPatientModal
        open={addPatientOpen}
        onClose={() => setAddPatientOpen(false)}
        onCreated={handlePatientCreated}
      />
    </div>
  );
}
