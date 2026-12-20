"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  AlertCircleIcon,
  CheckmarkCircle01Icon,
  File01Icon,
  Search01Icon,
  Upload01Icon,
  InboxIcon,
} from "@hugeicons/core-free-icons";
import { PatientSearchBar } from "@/components/dashboards/organization/PatientSearchBar";
import { UploadRecordModal } from "@/components/dashboards/organization/UploadRecordModal";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { Avatar, ListRow, PageIntro, Panel } from "@/components/common/kit";
import { Card, CardContent } from "@/components/ui/card";
import { api, ApiError, CATEGORY_LABEL, type Page, type PatientLookupView, type UploadedRecordView } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { formatDate } from "@/utils/formatDate";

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
    <div className="max-w-3xl space-y-6">
      <PageIntro title="Upload Records" description="Find a patient by Karevo ID to add a record to their profile. They see it in their app straight away." />

      <PatientSearchBar onSearch={handleSearch} loading={state === "searching"} />

      {state === "idle" && (
        <Card>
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
        <Card>
          <CardContent className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Avatar name={result.name} tone="brand" />
                <div>
                  <p className="font-semibold text-foreground">{result.name}</p>
                  <p className="text-sm text-muted-foreground">{result.karevoId}</p>
                </div>
              </div>
              <Badge label="Found" variant="approved" icon={<HugeiconsIcon icon={CheckmarkCircle01Icon} size={12} />} />
            </div>
            {justUploaded ? (
              <p className="rounded-2xl bg-success-soft px-4 py-3 text-14 font-medium text-success">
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
        <Card>
          <CardContent className="flex items-start gap-3">
            <Avatar icon={AlertCircleIcon} tone="danger" />
            <div>
              <p className="text-sm font-semibold text-foreground">
                {state === "not-found" ? "No patient found with this Karevo ID" : "Couldn't search right now"}
              </p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {state === "not-found"
                  ? `Check the ID (${lastQuery}) and try again. Patients find theirs on their Home page in the app.`
                  : errorText}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      <Panel title="Uploaded by your team">
        {uploads.error ? (
          <p className="py-6 text-14 text-danger">{uploads.error.display}</p>
        ) : uploads.loading && !uploads.data ? (
          <LoadingSpinner />
        ) : rows.length === 0 ? (
          <EmptyState
            icon={<HugeiconsIcon icon={InboxIcon} size={28} />}
            title="No records uploaded yet"
            message="Records your team uploads for patients will appear here."
          />
        ) : (
          <>
            {rows.map((record) => (
              <ListRow
                key={record.id}
                href={`/dashboards/organization/patients/${record.patient.karevoId}`}
                avatar={<Avatar icon={File01Icon} />}
                title={record.title ?? record.type}
                detail={`${record.patient.name} · ${record.patient.karevoId}`}
                meta={`${formatDate(record.receivedAt)}${record.uploadedBy ? ` · ${record.uploadedBy.name}` : ""}`}
                trailing={<Badge label={CATEGORY_LABEL[record.category] ?? record.type} variant="neutral" />}
              />
            ))}
            {nextCursor && (
              <div className="py-4">
                <Button variant="secondary" loading={loadingMore} onClick={loadMore} className="w-full">
                  Load more
                </Button>
              </div>
            )}
          </>
        )}
      </Panel>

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
