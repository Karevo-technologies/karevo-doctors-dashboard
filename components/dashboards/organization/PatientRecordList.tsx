"use client";

import { useState } from "react";
import { Badge } from "@/components/common/Badge";
import { Panel } from "@/components/common/kit";
import { formatDate, formatDateOnly } from "@/utils/formatDate";
import type { OrgRecordView, PatientRef } from "@/lib/api";
import { RecordAttachment } from "./RecordFields";
import { PaperRecord } from "./PaperRecord";

// A patient's records as the organisation sees them, each opening as the paper form.
export function PatientRecordList({ records, patient }: { records: OrgRecordView[]; patient: PatientRef }) {
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <Panel>
      {records.map((record) => (
        <div key={record.id} className="flex flex-col gap-2 py-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate font-semibold text-foreground">{record.title ?? record.type}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {record.issuedBy.name} · issued {formatDateOnly(record.issuedDate)}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {record.template && <Badge label={record.template.name} variant="approved" />}
                {record.attachment && <Badge label="File attached" variant="pending" />}
                <Badge label={record.type} variant="neutral" />
              </div>
            </div>
            <p className="text-sm text-foreground">{record.summary}</p>
            {expanded === record.id && (
              <div className="-mx-2 space-y-4 rounded-2xl bg-muted px-2 py-4 sm:mx-0 sm:p-6">
                <PaperRecord record={record} patient={patient} />
                <div className="mx-auto max-w-[820px]">
                  <RecordAttachment record={record} />
                </div>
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
          </div>
      ))}
    </Panel>
  );
}
