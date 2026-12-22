"use client";

import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Download04Icon, FileAttachmentIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/common/Button";
import { downloadFile, ApiError, type OrgRecordView } from "@/lib/api";

function fileSize(bytes: number) {
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

/** The file an organisation attached. Opening it is recorded as an access. */
export function RecordAttachment({ record }: { record: OrgRecordView }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (!record.attachment) return null;
  const { name, size } = record.attachment;
  return (
    <div className="space-y-1">
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-cloud bg-background p-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300">
          <HugeiconsIcon icon={FileAttachmentIcon} size={20} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-14 font-medium text-foreground">{name}</p>
          <p className="text-xs text-muted-foreground">{fileSize(size)}</p>
        </div>
        <Button
          size="sm"
          variant="outline"
          loading={busy}
          onClick={async () => {
            setBusy(true);
            setError("");
            try {
              await downloadFile(`/org/records/${record.id}/attachment`, name);
            } catch (e) {
              setError(e instanceof ApiError ? e.display : "Couldn't download the file.");
            } finally {
              setBusy(false);
            }
          }}
        >
          <HugeiconsIcon icon={Download04Icon} size={14} />
          Download
        </Button>
      </div>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
