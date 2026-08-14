"use client";

import { useState, type FormEvent } from "react";
import { Modal } from "@/components/common/Modal";
import { Button } from "@/components/common/Button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useOrgData } from "@/context/OrgDataContext";

interface InviteUserModalProps {
  open: boolean;
  onClose: () => void;
}

// Form for inviting a regular user to this organisation by email — no name or role required yet
export function InviteUserModal({ open, onClose }: InviteUserModalProps) {
  const { inviteUser } = useOrgData();
  const [email, setEmail] = useState("");
  const [touched, setTouched] = useState(false);

  const isValid = email.trim() !== "";

  const reset = () => {
    setEmail("");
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
    inviteUser(email.trim());
    reset();
    onClose();
  };

  return (
    <Modal open={open} onClose={handleClose} title="Invite User">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label>Email address</Label>
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="user@example.com"
          />
          {touched && !email.trim() && (
            <p className="text-xs text-destructive">Email is required</p>
          )}
          <p className="text-xs text-muted-foreground">
            We&apos;ll send an invite link to this address to join your organisation.
          </p>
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
