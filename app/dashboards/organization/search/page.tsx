"use client";

import { useState } from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  AlertCircleIcon,
  CheckmarkCircle01Icon,
  Search01Icon,
} from "@hugeicons/core-free-icons";
import type { PatientSearchResult } from "@/mock/patientData";
import { PatientSearchBar } from "@/components/dashboards/organization/PatientSearchBar";
import { RequestForm } from "@/components/dashboards/organization/RequestForm";
import { Modal } from "@/components/common/Modal";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { Avatar, PageIntro } from "@/components/common/kit";
import { Card, CardContent } from "@/components/ui/card";
import { api, ApiError, type OrgConsentView, type PatientLookupView, type ShareCategory } from "@/lib/api";

type SearchState = "idle" | "searching" | "found" | "not-found";

export default function OrganizationSearchPage() {
  const [requestError, setRequestError] = useState("");
  const [state, setState] = useState<SearchState>("idle");
  const [result, setResult] = useState<PatientSearchResult | null>(null);
  const [lastQuery, setLastQuery] = useState("");
  const [formOpen, setFormOpen] = useState(false);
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
    <div className="max-w-3xl space-y-6">
      <PageIntro title="Find a Patient" description="Search by Karevo ID to see a patient or request access to their records." />

      <PatientSearchBar onSearch={handleSearch} loading={state === "searching"} />

      {state === "idle" && (
        <Card>
          <CardContent>
            <EmptyState
              icon={<HugeiconsIcon icon={Search01Icon} size={22} />}
              title="Search for a patient"
              message="Enter a patient's Karevo ID above to find their profile and request record access."
            />
          </CardContent>
        </Card>
      )}

      {state === "found" && result && (
        <Card>
          <CardContent className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Avatar name={`${result.firstName} ${result.lastName}`} tone="brand" />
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
              <p className="rounded-2xl bg-success-soft px-4 py-3 text-14 font-medium text-success">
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
        <Card>
          <CardContent className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <Avatar icon={AlertCircleIcon} tone="danger" />
              <div>
                <p className="text-sm font-semibold text-foreground">
                  No patient found with this Karevo ID
                </p>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  Check the ID ({lastQuery}) and try again. If they&apos;re new to Karevo, ask them to sign up in the Karevo app. Their ID is on their Home page in the app.
                </p>
              </div>
            </div>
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

    </div>
  );
}
