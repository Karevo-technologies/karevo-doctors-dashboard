"use client";

import { useState, type FormEvent } from "react";
import { Modal } from "@/components/common/Modal";
import { Button } from "@/components/common/Button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAdminData } from "@/context/AdminDataContext";
import type { TeamMemberRole } from "@/mock/teamData";

interface InviteMemberModalProps {
  open: boolean;
  onClose: () => void;
}

// Form for adding a new staff member to this organisation's account
export function InviteMemberModal({ open, onClose }: InviteMemberModalProps) {
  const { inviteTeamMember } = useAdminData();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<TeamMemberRole>("member");
  const [touched, setTouched] = useState(false);

  const isValid = name.trim() !== "" && email.trim() !== "";

  const reset = () => {
    setName("");
    setEmail("");
    setRole("member");
    setTouched(false);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!isValid) return;
    inviteTeamMember(name.trim(), email.trim(), role);
    reset();
    onClose();
  };

  return (
    <Modal open={open} onClose={handleClose} title="Invite Team Member">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label>Full Name</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} />
          {touched && !name.trim() && (
            <p className="text-xs text-destructive">Name is required</p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label>Email</Label>
          <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          {touched && !email.trim() && (
            <p className="text-xs text-destructive">Email is required</p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label>Role</Label>
          <Select value={role} onValueChange={(v) => setRole((v as TeamMemberRole) ?? "member")}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="member">Member</SelectItem>
              <SelectItem value="admin">Admin</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="ghost" className="h-auto rounded-full px-4 py-2.5" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" className="h-auto rounded-full px-4 py-2.5">
            Send Invite
          </Button>
        </div>
      </form>
    </Modal>
  );
}
