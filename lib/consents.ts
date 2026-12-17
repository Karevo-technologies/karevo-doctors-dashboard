import type { RecordRequest, RequestStatus } from "@/mock/requestData";
import { CATEGORY_LABEL, type ConsentStatus, type OrgConsentView } from "./api";

const STATUS: Record<ConsentStatus, RequestStatus> = {
  pending: "pending",
  active: "approved",
  declined: "declined",
  revoked: "declined",
  expired: "declined",
};

/** API consent request → the shape RequestCard renders. */
export function toRecordRequest(c: OrgConsentView): RecordRequest {
  const expired = c.status === "active" && !!c.expiresAt && new Date(c.expiresAt) <= new Date();
  return {
    id: c.id,
    kidNumber: c.patient.karevoId,
    patientName: c.patient.name,
    recordType: c.scope.map((s) => CATEGORY_LABEL[s] ?? s).join(", "),
    reason: c.purpose,
    status: expired ? "declined" : STATUS[c.status],
    sentAt: c.requestedAt,
    respondedAt: c.resolvedAt,
    recordContent: null,
  };
}
