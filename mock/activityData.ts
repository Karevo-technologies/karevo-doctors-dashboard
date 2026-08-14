export type ActivityStatus = "pending" | "approved" | "declined" | "viewed";

export interface ActivityItem {
  id: string;
  action: string;
  description: string;
  timestamp: string;
  status: ActivityStatus;
}

export const mockActivityLog: ActivityItem[] = [
  {
    id: "ACT-001",
    action: "Request Sent",
    description: "Access request sent to KID-20260001 for Vaccination History",
    timestamp: "2026-06-10T09:30:00Z",
    status: "pending",
  },
  {
    id: "ACT-002",
    action: "Request Approved",
    description: "KID-20260002 approved access to Blood Test Result",
    timestamp: "2026-06-09T16:45:00Z",
    status: "approved",
  },
  {
    id: "ACT-003",
    action: "Record Viewed",
    description: "Blood Test Result for KID-20260002 was viewed",
    timestamp: "2026-06-09T16:50:00Z",
    status: "viewed",
  },
  {
    id: "ACT-004",
    action: "Request Declined",
    description: "KID-20260003 declined access to Medical Certificate",
    timestamp: "2026-06-08T13:20:00Z",
    status: "declined",
  },
];
