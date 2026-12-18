"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  AlertCircleIcon,
  CheckmarkCircle01Icon,
  Search01Icon,
  Upload01Icon,
  InboxIcon,
} from "@hugeicons/core-free-icons";
import { PatientSearchBar } from "@/components/dashboards/organization/PatientSearchBar";
import { UploadRecordModal } from "@/components/dashboards/organization/UploadRecordModal";
import { Badge, BADGE_VARIANT_CLASSES } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { Card, CardContent } from "@/components/ui/card";
import { api, ApiError, CATEGORY_LABEL, type Page, type PatientLookupView, type UploadedRecordView } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { formatDate } from "@/utils/formatDate";
import { cn } from "@/lib/utils";

type SearchState = "idle" | "searching" | "found" | "not-found" | "error";

export default function UploadRecordsPage() {
  const [state, setState] = useState<SearchState>("idle");
  const [result, setResult] = useState<PatientLookupView | null>(null);
  const [lastQuery, setLastQuery] = useState("");
  const [errorText, setErrorText] = useState("");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [justUploaded, setJustUploaded] = useState(false);

  const uploads = useApi(useCallback(() => api<Page<UploadedRecordView>>("/org/records", { query: { limit: 20 } }), []));
  const [more, setMore] = useState<{ rows: UploadedRecordView[]; cursor: string | null } | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const rows = [...(uploads.data?.data ?? []), ...(more?.rows ?? [])];
  const nextCursor = more ? more.cursor : uploads.data?.nextCursor ?? null;

  const loadMore = async () => {
    if (!nextCursor) return;
    setLoadingMore(true);
    try {
      const page = await api<Page<UploadedRecordView>>("/org/records", { query: { limit: 20, cursor: nextCursor } });
      setMore({ rows: [...(more?.rows ?? []), ...page.data], cursor: page.nextCursor });
    } finally {
      setLoadingMore(false);
    }
  };

  const handleSearch = async (kidNumber: string) => {
    setState("searching");
    setJustUploaded(false);
    setLastQuery(kidNumber);
    try {
      setResult(await api<PatientLookupView>(`/org/patients/${encodeURIComponent(kidNumber.toUpperCase())}`));
      setState("found");
    } catch (e) {
      setResult(null);
      if (e instanceof ApiError && e.status === 404) {
        setState("not-found");
      } else {
        setErrorText(e instanceof ApiError ? e.display : "Something went wrong.");
        setState("error");
      }
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Upload Records</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Find a patient by Karevo ID to add a record to their profile. They see it in their app straight away.
        </p>
      </div>

      <PatientSearchBar onSearch={handleSearch} loading={state === "searching"} />

      {state === "idle" && (
        <Card className="rounded-2xl">
          <CardContent>
            <EmptyState
              icon={<HugeiconsIcon icon={Search01Icon} size={22} />}
              title="Search for a patient"
              message="Enter a patient's Karevo ID above to upload a record to their profile."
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
                  {result.name
                    .split(" ")
                    .map((p) => p[0])
                    .slice(0, 2)
                    .join("")}
                </div>
                <div>
                  <p className="font-semibold text-foreground">{result.name}</p>
                  <p className="text-sm text-muted-foreground">{result.karevoId}</p>
                </div>
              </div>
              <Badge label="Found" variant="approved" icon={<HugeiconsIcon icon={CheckmarkCircle01Icon} size={12} />} />
            </div>
            {justUploaded ? (
              <p className={cn("rounded-full px-4 py-2.5 text-sm font-medium", BADGE_VARIANT_CLASSES.approved)}>
                Record uploaded to this patient&apos;s profile.
              </p>
            ) : (
              <div className="flex flex-wrap gap-3">
                <Button onClick={() => setUploadOpen(true)}>
                  <HugeiconsIcon icon={Upload01Icon} size={16} />
                  Upload Record
                </Button>
                <Link href={`/dashboards/organization/patients/${result.karevoId}`}>
                  <Button variant="outline">View Profile</Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {(state === "not-found" || state === "error") && (
        <Card className="rounded-2xl">
          <CardContent className="flex items-start gap-3">
            <div className={cn("flex size-9 shrink-0 items-center justify-center rounded-full", BADGE_VARIANT_CLASSES.declined)}>
              <HugeiconsIcon icon={AlertCircleIcon} size={17} />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">
                {state === "not-found" ? "No patient found with this Karevo ID" : "Couldn't search right now"}
              </p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {state === "not-found"
                  ? `Check the ID (${lastQuery}) and try again. Patients find theirs on their Karevo ID card in the app.`
                  : errorText}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-foreground">Recently uploaded by your team</h2>
        {uploads.error ? (
          <p className="text-sm text-destructive">{uploads.error.display}</p>
        ) : uploads.loading && !uploads.data ? (
          <LoadingSpinner />
        ) : rows.length === 0 ? (
          <Card className="rounded-2xl">
            <CardContent>
              <EmptyState
                icon={<HugeiconsIcon icon={InboxIcon} size={22} />}
                title="No records uploaded yet"
                message="Records your team uploads for patients will appear here."
              />
            </CardContent>
          </Card>
        ) : (
          <>
            {rows.map((record) => (
              <Link key={record.id} href={`/dashboards/organization/patients/${record.patient.karevoId}`} className="block">
                <Card className="rounded-2xl transition-colors hover:border-primary/30">
                  <CardContent className="flex flex-col gap-2">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-foreground">{record.title ?? record.type}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {record.patient.name} · {record.patient.karevoId}
                        </p>
                      </div>
                      <Badge label={CATEGORY_LABEL[record.category] ?? record.type} variant="neutral" />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {record.type} · Uploaded {formatDate(record.receivedAt)}
                      {record.uploadedBy && <> by {record.uploadedBy.name}</>}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
            {nextCursor && (
              <Button variant="outline" loading={loadingMore} onClick={loadMore} className="w-full">
                Load more
              </Button>
            )}
          </>
        )}
      </div>

      {result && (
        <UploadRecordModal
          open={uploadOpen}
          onClose={() => setUploadOpen(false)}
          kidNumber={result.karevoId}
          onUploaded={() => {
            setUploadOpen(false);
            setJustUploaded(true);
            setMore(null);
            uploads.reload();
          }}
        />
      )}
    </div>
  );
}
