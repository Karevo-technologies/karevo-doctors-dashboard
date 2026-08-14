import type { RecordRequest, RequestStatus } from "@/mock/requestData";

export interface RequestCounts {
  total: number;
  pending: number;
  approved: number;
  declined: number;
}

// Returns counts for each status from a requests array
export function getRequestCounts(requests: RecordRequest[]): RequestCounts {
  return {
    total: requests.length,
    pending: requests.filter((r) => r.status === "pending").length,
    approved: requests.filter((r) => r.status === "approved").length,
    declined: requests.filter((r) => r.status === "declined").length,
  };
}

// Filters requests by status, or returns all when status is "all"
export function filterRequests(
  requests: RecordRequest[],
  status: RequestStatus | "all"
): RecordRequest[] {
  if (status === "all") return requests;
  return requests.filter((r) => r.status === status);
}
