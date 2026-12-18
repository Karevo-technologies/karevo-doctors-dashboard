"use client";

import { useState } from "react";
import { Badge } from "@/components/common/Badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatDate, formatDateOnly } from "@/utils/formatDate";
import type { OrgRecordView } from "@/lib/api";

// A patient's records as the organisation sees them, each expandable to its full details.
export function PatientRecordList({ records }: { records: OrgRecordView[] }) {
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <div className="space-y-3">
      {records.map((record) => (
        <Card key={record.id} className="rounded-2xl">
          <CardContent className="flex flex-col gap-2">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate font-semibold text-foreground">{record.title ?? record.type}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {record.issuedBy.name} · issued {formatDateOnly(record.issuedDate)}
                </p>
              </div>
              <Badge label={record.type} variant="neutral" />
            </div>
            <p className="text-sm text-foreground">{record.summary}</p>
            {expanded === record.id && (
              <div className="space-y-2 rounded-lg bg-muted/50 p-3 text-sm">
                <p className="whitespace-pre-wrap text-foreground">{record.details}</p>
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
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
