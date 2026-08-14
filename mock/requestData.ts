export type RequestStatus = "pending" | "approved" | "declined";

export interface RecordContent {
  title: string;
  issuedBy: string;
  issuedDate: string;
  summary: string;
  details: string;
}

export interface RecordRequest {
  id: string;
  kidNumber: string;
  patientName: string;
  recordType: string;
  reason: string;
  status: RequestStatus;
  sentAt: string;
  respondedAt: string | null;
  recordContent: RecordContent | null;
}

export const RECORD_TYPES = [
  "Vaccination History",
  "Blood Test Result",
  "Medical Certificate",
  "Prescription Record",
  "General Health Record",
];

export const mockRequests: RecordRequest[] = [
  {
    id: "REQ-001",
    kidNumber: "KID-20260001",
    patientName: "Amara Okafor",
    recordType: "Vaccination History",
    reason: "Student health clearance for resumption",
    status: "pending",
    sentAt: "2026-06-10T09:30:00Z",
    respondedAt: null,
    recordContent: null,
  },
  {
    id: "REQ-002",
    kidNumber: "KID-20260002",
    patientName: "Emeka Nwosu",
    recordType: "Blood Test Result",
    reason: "Pre-employment health check",
    status: "approved",
    sentAt: "2026-06-09T14:00:00Z",
    respondedAt: "2026-06-09T16:45:00Z",
    recordContent: {
      title: "Blood Test Result",
      issuedBy: "Helix Biogen Institute",
      issuedDate: "2026-05-15",
      summary: "All values within normal range.",
      details: "Haemoglobin: 14.2 g/dL, WBC: 6.1, Platelets: 250",
    },
  },
  {
    id: "REQ-003",
    kidNumber: "KID-20260003",
    patientName: "Fatima Bello",
    recordType: "Medical Certificate",
    reason: "Insurance policy verification",
    status: "declined",
    sentAt: "2026-06-08T11:00:00Z",
    respondedAt: "2026-06-08T13:20:00Z",
    recordContent: null,
  },
];
