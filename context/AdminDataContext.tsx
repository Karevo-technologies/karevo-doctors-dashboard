"use client";

import { createContext, useContext, useRef, useState, type ReactNode } from "react";
import { mockOrg, type OrgAccount } from "@/mock/orgData";
import { mockTeamMembers, type TeamMember, type TeamMemberRole } from "@/mock/teamData";

export interface OrgProfileUpdate {
  name: string;
  type: string;
  cacNumber: string;
  email: string;
  phone: string;
  authorisedPerson: string;
}

interface AdminDataContextValue {
  orgProfile: OrgAccount;
  updateOrgProfile: (updates: OrgProfileUpdate) => void;
  teamMembers: TeamMember[];
  inviteTeamMember: (name: string, email: string, role: TeamMemberRole) => void;
  removeTeamMember: (id: string) => void;
}

const AdminDataContext = createContext<AdminDataContextValue | null>(null);

// Holds this organisation's own editable profile and team, for the admin view of its dashboard
export function AdminDataProvider({ children }: { children: ReactNode }) {
  const [orgProfile, setOrgProfile] = useState<OrgAccount>(mockOrg);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(mockTeamMembers);
  const idCounter = useRef(mockTeamMembers.length);

  const updateOrgProfile = (updates: OrgProfileUpdate) => {
    setOrgProfile((prev) => ({ ...prev, ...updates }));
  };

  const inviteTeamMember = (name: string, email: string, role: TeamMemberRole) => {
    idCounter.current += 1;
    const member: TeamMember = {
      id: `TEAM-${String(idCounter.current).padStart(3, "0")}`,
      name,
      email,
      role,
      addedDate: new Date().toISOString(),
    };
    setTeamMembers((prev) => [...prev, member]);
  };

  const removeTeamMember = (id: string) => {
    setTeamMembers((prev) => prev.filter((m) => m.id !== id));
  };

  return (
    <AdminDataContext.Provider
      value={{ orgProfile, updateOrgProfile, teamMembers, inviteTeamMember, removeTeamMember }}
    >
      {children}
    </AdminDataContext.Provider>
  );
}

export function useAdminData() {
  const ctx = useContext(AdminDataContext);
  if (!ctx) throw new Error("useAdminData must be used within AdminDataProvider");
  return ctx;
}
