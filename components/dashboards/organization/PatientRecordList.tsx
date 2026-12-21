"use client";

import { useState } from "react";
import { Badge } from "@/components/common/Badge";
import { Panel } from "@/components/common/kit";
import { formatDate, formatDateOnly } from "@/utils/formatDate";
import type { OrgRecordView } from "@/lib/api";
import { RecordAttachment, RecordFields } from "./RecordFields";

// A patient's records as the organisation sees them, each expandable to its full details.
export function PatientRecordList({ records }: { records: OrgRecordView[] }) {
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
              <div className="space-y-4 rounded-2xl bg-muted p-4 text-14 break-words">
                {record.fields?.length ? (
                  <RecordFields fields={record.fields} />
                ) : (
                  <p className="whitespace-pre-wrap text-foreground">{record.details}</p>
                )}
                <RecordAttachment record={record} />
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
          </div>
      ))}
    </Panel>
  );
}
