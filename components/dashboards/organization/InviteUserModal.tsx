"use client";

import { useState, type FormEvent } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { CheckmarkCircle01Icon } from "@hugeicons/core-free-icons";
import { Modal } from "@/components/common/Modal";
import { Button } from "@/components/common/Button";
import { BADGE_VARIANT_CLASSES } from "@/components/common/Badge";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useOrgData } from "@/context/OrgDataContext";
import { cn } from "@/lib/utils";

interface InviteUserModalProps {
  open: boolean;
  onClose: () => void;
}

// Form for inviting a regular user to this organisation by email — no name or role required yet
export function InviteUserModal({ open, onClose }: InviteUserModalProps) {
  const { inviteUser } = useOrgData();
  const [email, setEmail] = useState("");
  const [touched, setTouched] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const isValid = email.trim() !== "";

  const reset = () => {
    setEmail("");
    setTouched(false);
    setSentTo(null);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!isValid) return;
    const trimmedEmail = email.trim();
    inviteUser(trimmedEmail);
    setSentTo(trimmedEmail);
  };

  return (
    <Modal open={open} onClose={handleClose} title={sentTo ? "Invite Sent" : "Invite User"}>
      {sentTo ? (
        <div className="flex flex-col items-center gap-3 py-4 text-center">
          <div
            className={cn(
              "flex size-14 items-center justify-center rounded-full duration-300 animate-in zoom-in-50",
              BADGE_VARIANT_CLASSES.approved
            )}
          >
            <HugeiconsIcon icon={CheckmarkCircle01Icon} size={28} />
          </div>
          <div className="animate-in fade-in slide-in-from-bottom-1 duration-300">
            <p className="font-semibold text-foreground">Invite sent!</p>
            <p className="mt-1 text-sm text-muted-foreground">
              We sent an invite link to <span className="font-medium text-foreground">{sentTo}</span>.
            </p>
          </div>
          <Button className="mt-2 h-auto rounded-full px-5 py-2.5" onClick={handleClose}>
            Done
          </Button>
        </div>
      ) : (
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
            <Button
              type="button"
              variant="ghost"
              className="h-auto rounded-full px-4 py-2.5"
              onClick={handleClose}
            >
              Cancel
            </Button>
            <Button type="submit" className="h-auto rounded-full px-4 py-2.5">
              Send Invite
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
