import { HugeiconsIcon } from "@hugeicons/react";
import { SquareLock02Icon } from "@hugeicons/core-free-icons";
import type { RecordContent } from "@/mock/requestData";
import { formatDate } from "@/utils/formatDate";
import { Card, CardContent } from "@/components/ui/card";

interface RecordViewerProps {
  patientName: string;
  kidNumber: string;
  recordType: string;
  content: RecordContent;
  approvedAt: string | null;
}

// Read-only display of an approved health record. This is the only place record content renders.
export function RecordViewer({
  patientName,
  kidNumber,
  recordType,
  content,
  approvedAt,
}: RecordViewerProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
        <HugeiconsIcon icon={SquareLock02Icon} size={18} className="mt-0.5 shrink-0" />
        <span>Approved Record — View Only. This record cannot be downloaded or copied.</span>
      </div>
      <Card>
        <CardContent>
          <div className="mb-6 grid grid-cols-1 gap-4 border-b border-border pb-6 sm:grid-cols-2">
            <Field label="Patient" value={patientName} />
            <Field label="K-ID Number" value={kidNumber} />
            <Field label="Record Type" value={recordType} />
            <Field label="Issued By" value={content.issuedBy} />
            <Field label="Date Issued" value={content.issuedDate} />
            <Field label="Patient Approved On" value={formatDate(approvedAt)} />
          </div>
          <div className="space-y-4">
            <div>
              <p className="mb-1 text-xs font-medium uppercase text-muted-foreground">Summary</p>
              <p className="text-sm text-foreground">{content.summary}</p>
            </div>
            <div>
              <p className="mb-1 text-xs font-medium uppercase text-muted-foreground">Details</p>
              <p className="text-sm text-foreground">{content.details}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-medium uppercase text-muted-foreground">{label}</p>
      <p className="text-sm font-semibold text-foreground">{value}</p>
    </div>
  );
}
