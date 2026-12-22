"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { OrgAccount } from "@/mock/orgData";
import {
  api,
  refreshSession,
  setAccessToken,
  setSessionLostHandler,
  setTwoFactorRequiredHandler,
  type MemberView,
  type OrgAuthResponse,
  type OrgTwoFactorChallenge,
  type OrgMeView,
  type OrgProfileView,
} from "@/lib/api";

export type UserRole = "organization" | "admin";

interface AuthContextValue {
  role: UserRole;
  org: OrgAccount | null;
  member: MemberView | null;
  /** The organisation as the API returns it. */
  profile: OrgProfileView | null;
  /** Replace the organisation profile after an edit. */
  setProfile: (profile: OrgProfileView) => void;
  setMember: (member: MemberView) => void;
  /** True if the signed-in staff member is an organisation admin. */
  isOrgAdmin: boolean;
  isAuthenticated: boolean;
  /** True while the saved session is being restored on page load. */
  initializing: boolean;
  /** Throws ApiError on failure. Returns a challenge when a code from the authenticator app is needed. */
  login: (email: string, password: string) => Promise<OrgTwoFactorChallenge | null>;
  /** Sign-in step 2 with two-factor on. Throws ApiError on failure. */
  /** Resolves to how many backup codes are left if one was used, else undefined. */
  verifyTwoFactor: (challengeToken: string, code: string) => Promise<number | undefined>;
  /** Start a session from an auth response (e.g. after accepting an invite). */
  startSession: (res: OrgAuthResponse) => void;
  logout: () => Promise<void>;
  switchRole: (role: UserRole) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const KIND_LABEL: Record<string, string> = {
  hospital: "Hospital",
  insurer: "Insurer",
  pharmacy: "Pharmacy",
  lab: "Laboratory",
  clinic: "Clinic",
  school: "School",
  employer: "Employer",
  other: "Other",
};

/** API organisation profile → the shape the existing UI components use. */
function toOrgAccount({ org, member }: OrgMeView): OrgAccount {
  return {
    id: org.id,
    name: org.name,
    type: KIND_LABEL[org.kind] ?? org.kind,
    cacNumber: org.cacNumber ?? "—",
    email: org.email ?? "—",
    phone: org.phone ?? "—",
    verificationStatus:
      org.status === "verified" ? "verified" : org.status === "pending" ? "pending" : "rejected",
    joinedDate: org.createdAt.slice(0, 10),
    // The avatar shows the signed-in staff member.
    authorisedPerson: member.name,
  };
}

// Holds the signed-in staff member, their organisation, and the active view.
export function AuthProvider({ children }: { children: ReactNode }) {
  const [me, setMe] = useState<OrgMeView | null>(null);
  const [initializing, setInitializing] = useState(true);
  const [role, setRole] = useState<UserRole>("organization");

  // Restore the session from the refresh cookie on first load.
  useEffect(() => {
    let cancelled = false;
    setSessionLostHandler(() => setMe(null));
    setTwoFactorRequiredHandler(() => setMe((cur) => (cur ? { ...cur, member: { ...cur.member, twoFactorEnabled: false } } : cur)));
    refreshSession()
      .then((res) => {
        if (!cancelled && res) setMe(res.me);
      })
      .finally(() => {
        if (!cancelled) setInitializing(false);
      });
    return () => {
      cancelled = true;
      setSessionLostHandler(null);
      setTwoFactorRequiredHandler(null);
    };
  }, []);

  const startSession = useCallback((res: OrgAuthResponse) => {
    setAccessToken(res.accessToken);
    setMe(res.me);
    setRole("organization");
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await api<OrgAuthResponse | OrgTwoFactorChallenge>("/org/auth/login", {
        method: "POST",
        body: { email, password },
        noRetry: true,
      });
      if ("mfaRequired" in res) return res;
      startSession(res);
      return null;
    },
    [startSession],
  );

  const verifyTwoFactor = useCallback(
    async (challengeToken: string, code: string) => {
      const res = await api<OrgAuthResponse>("/org/auth/2fa/verify", {
        method: "POST",
        body: { challengeToken, code },
        noRetry: true,
      });
      startSession(res);
      return res.backupCodesLeft;
    },
    [startSession],
  );

  const logout = useCallback(async () => {
    try {
      await api<void>("/org/auth/logout", { method: "POST", noRetry: true });
    } catch {
      /* clear locally regardless */
    }
    setAccessToken(null);
    setMe(null);
    setRole("organization");
  }, []);

  const isOrgAdmin = me?.member.role === "admin";

  const setProfile = useCallback((profile: OrgProfileView) => {
    setMe((cur) => (cur ? { ...cur, org: profile } : cur));
  }, []);

  const setMember = useCallback((member: MemberView) => {
    setMe((cur) => (cur ? { ...cur, member } : cur));
  }, []);

  const switchRole = useCallback(
    (nextRole: UserRole) => {
      // Members can't open the admin view.
      setRole(nextRole === "admin" && !isOrgAdmin ? "organization" : nextRole);
    },
    [isOrgAdmin],
  );

  return (
    <AuthContext.Provider
      value={{
        role,
        org: me ? toOrgAccount(me) : null,
        member: me?.member ?? null,
        profile: me?.org ?? null,
        setProfile,
        setMember,
        isOrgAdmin,
        isAuthenticated: !!me,
        initializing,
        login,
        verifyTwoFactor,
        startSession,
        logout,
        switchRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
