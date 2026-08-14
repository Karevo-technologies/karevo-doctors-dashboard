export type OrgUserStatus = "invited" | "active";

export interface OrgUser {
  id: string;
  email: string;
  status: OrgUserStatus;
  invitedDate: string;
}

export const mockOrgUsers: OrgUser[] = [
  { id: "USR-001", email: "grace.udo@lautech.edu.ng", status: "active", invitedDate: "2026-05-12" },
  { id: "USR-002", email: "samuel.eze@lautech.edu.ng", status: "active", invitedDate: "2026-05-28" },
  { id: "USR-003", email: "blessing.okoye@lautech.edu.ng", status: "invited", invitedDate: "2026-06-10" },
];
