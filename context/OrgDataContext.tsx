"use client";

import { createContext, useContext, useRef, useState, type ReactNode } from "react";
import { mockRequests, type RecordRequest } from "@/mock/requestData";
import { mockActivityLog, type ActivityItem } from "@/mock/activityData";
import { mockOrgUsers, type OrgUser } from "@/mock/orgUserData";
import { mockPatients, type PatientSearchResult } from "@/mock/patientData";
import { mockPatientRecords, type PatientRecord } from "@/mock/patientRecordsData";

interface SubmitRequestInput {
  kidNumber: string;
  patientName: string;
  recordType: string;
  reason: string;
}

interface AddPatientInput {
  firstName: string;
  lastName: string;
}

interface UploadRecordInput {
  kidNumber: string;
  title: string;
  recordType: string;
  fileName: string;
  notes: string;
}

interface OrgDataContextValue {
  requests: RecordRequest[];
  activityLog: ActivityItem[];
  submitRequest: (input: SubmitRequestInput) => void;
  markRecordViewed: (requestId: string) => void;
  orgUsers: OrgUser[];
  inviteUser: (email: string) => void;
  removeOrgUser: (id: string) => void;
  patients: PatientSearchResult[];
  findPatient: (kidNumber: string) => PatientSearchResult | null;
  addPatient: (input: AddPatientInput) => PatientSearchResult;
  patientRecords: PatientRecord[];
  getPatientRecords: (kidNumber: string) => PatientRecord[];
  uploadRecord: (input: UploadRecordInput) => PatientRecord;
  grantRecordAccess: (kidNumber: string, patientName: string) => void;
}

const OrgDataContext = createContext<OrgDataContextValue | null>(null);

function sortNewestFirst(items: ActivityItem[]) {
  return [...items].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
}

// Holds the organisation's requests and activity log in memory, standing in for the backend
export function OrgDataProvider({ children }: { children: ReactNode }) {
  const [requests, setRequests] = useState<RecordRequest[]>(mockRequests);
  const [activityLog, setActivityLog] = useState<ActivityItem[]>(() =>
    sortNewestFirst(mockActivityLog)
  );
  const [orgUsers, setOrgUsers] = useState<OrgUser[]>(mockOrgUsers);
  const [patients, setPatients] = useState<PatientSearchResult[]>(mockPatients);
  const [patientRecords, setPatientRecords] = useState<PatientRecord[]>(mockPatientRecords);
  const viewedRequestIds = useRef(new Set<string>());
  const idCounter = useRef({
    req: mockRequests.length,
    act: mockActivityLog.length,
    usr: mockOrgUsers.length,
    pat: mockPatients.length,
    rec: mockPatientRecords.length,
  });

  const submitRequest = ({ kidNumber, patientName, recordType, reason }: SubmitRequestInput) => {
    idCounter.current.req += 1;
    const sentAt = new Date().toISOString();
    const newRequest: RecordRequest = {
      id: `REQ-${String(idCounter.current.req).padStart(3, "0")}`,
      kidNumber,
      patientName,
      recordType,
      reason,
      status: "pending",
      sentAt,
      respondedAt: null,
      recordContent: null,
    };
    setRequests((prev) => [newRequest, ...prev]);

    idCounter.current.act += 1;
    const activityItem: ActivityItem = {
      id: `ACT-${String(idCounter.current.act).padStart(3, "0")}`,
      action: "Request Sent",
      description: `Access request sent to ${kidNumber} for ${recordType}`,
      timestamp: sentAt,
      status: "pending",
    };
    setActivityLog((prev) => [activityItem, ...prev]);
  };

  const markRecordViewed = (requestId: string) => {
    if (viewedRequestIds.current.has(requestId)) return;
    const request = requests.find((r) => r.id === requestId);
    if (!request || request.status !== "approved") return;

    viewedRequestIds.current.add(requestId);
    idCounter.current.act += 1;
    const activityItem: ActivityItem = {
      id: `ACT-${String(idCounter.current.act).padStart(3, "0")}`,
      action: "Record Viewed",
      description: `${request.recordType} for ${request.kidNumber} was viewed`,
      timestamp: new Date().toISOString(),
      status: "viewed",
    };
    setActivityLog((prev) => [activityItem, ...prev]);
  };

  const inviteUser = (email: string) => {
    idCounter.current.usr += 1;
    const newUser: OrgUser = {
      id: `USR-${String(idCounter.current.usr).padStart(3, "0")}`,
      email,
      status: "invited",
      invitedDate: new Date().toISOString(),
    };
    setOrgUsers((prev) => [newUser, ...prev]);
  };

  const removeOrgUser = (id: string) => {
    setOrgUsers((prev) => prev.filter((u) => u.id !== id));
  };

  const findPatient = (kidNumber: string) => {
    return patients.find((p) => p.kidNumber === kidNumber) ?? null;
  };

  const addPatient = ({ firstName, lastName }: AddPatientInput) => {
    idCounter.current.pat += 1;
    const newPatient: PatientSearchResult = {
      kidNumber: `KID-${new Date().getFullYear()}${String(idCounter.current.pat).padStart(4, "0")}`,
      firstName,
      lastName,
      profileExists: false,
    };
    setPatients((prev) => [newPatient, ...prev]);

    idCounter.current.act += 1;
    const activityItem: ActivityItem = {
      id: `ACT-${String(idCounter.current.act).padStart(3, "0")}`,
      action: "Patient Added",
      description: `${firstName} ${lastName} was registered with K-ID ${newPatient.kidNumber}`,
      timestamp: new Date().toISOString(),
      status: "viewed",
    };
    setActivityLog((prev) => [activityItem, ...prev]);

    return newPatient;
  };

  const getPatientRecords = (kidNumber: string) => {
    return patientRecords.filter((r) => r.kidNumber === kidNumber);
  };

  const uploadRecord = ({ kidNumber, title, recordType, fileName, notes }: UploadRecordInput) => {
    idCounter.current.rec += 1;
    const uploadedAt = new Date().toISOString();
    const newRecord: PatientRecord = {
      id: `REC-${String(idCounter.current.rec).padStart(3, "0")}`,
      kidNumber,
      title,
      recordType,
      fileName,
      notes,
      uploadedAt,
    };
    setPatientRecords((prev) => [newRecord, ...prev]);

    idCounter.current.act += 1;
    const activityItem: ActivityItem = {
      id: `ACT-${String(idCounter.current.act).padStart(3, "0")}`,
      action: "Record Uploaded",
      description: `${title} (${recordType}) was uploaded for ${kidNumber}`,
      timestamp: uploadedAt,
      status: "viewed",
    };
    setActivityLog((prev) => [activityItem, ...prev]);

    return newRecord;
  };

  // Called once the org has scanned/verified the QR code the patient shows in person —
  // this is the patient's real-time consent to view their uploaded records this visit.
  const grantRecordAccess = (kidNumber: string, patientName: string) => {
    idCounter.current.act += 1;
    const activityItem: ActivityItem = {
      id: `ACT-${String(idCounter.current.act).padStart(3, "0")}`,
      action: "Record Access Granted",
      description: `${patientName} shared their QR code to unlock records (${kidNumber})`,
      timestamp: new Date().toISOString(),
      status: "approved",
    };
    setActivityLog((prev) => [activityItem, ...prev]);
  };

  return (
    <OrgDataContext.Provider
      value={{
        requests,
        activityLog,
        submitRequest,
        markRecordViewed,
        orgUsers,
        inviteUser,
        removeOrgUser,
        patients,
        findPatient,
        addPatient,
        patientRecords,
        getPatientRecords,
        uploadRecord,
        grantRecordAccess,
      }}
    >
      {children}
    </OrgDataContext.Provider>
  );
}

export function useOrgData() {
  const ctx = useContext(OrgDataContext);
  if (!ctx) throw new Error("useOrgData must be used within OrgDataProvider");
  return ctx;
}
