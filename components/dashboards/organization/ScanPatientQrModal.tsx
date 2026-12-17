"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { AlertCircleIcon, QrCodeScanIcon } from "@hugeicons/core-free-icons";
import { Modal } from "@/components/common/Modal";
import { Button } from "@/components/common/Button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

interface ScanPatientQrModalProps {
  open: boolean;
  onClose: () => void;
  /** The K-ID this scan must match — the patient's QR is only valid for their own profile. */
  expectedKidNumber: string;
  onVerified: () => void;
}

// Feature support doesn't change during a session, so this is a plain check rather than state.
const supportsCameraScan = typeof window !== "undefined" && "BarcodeDetector" in window;

// Verifies in-person patient consent by scanning the QR code shown on the patient's own
// device. Uses the browser's BarcodeDetector camera API where available, with a manual
// code-entry fallback for browsers without camera-scanning support (or if permission is denied).
export function ScanPatientQrModal({
  open,
  onClose,
  expectedKidNumber,
  onVerified,
}: ScanPatientQrModalProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const frameRef = useRef<number | null>(null);
  const [cameraStatus, setCameraStatus] = useState<"starting" | "ready" | "denied">("starting");
  const [manualCode, setManualCode] = useState("");
  const [error, setError] = useState("");

  const stopCamera = () => {
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  };

  const verifyCode = (rawValue: string) => {
    const code = rawValue.trim();
    if (!code) return;
    if (code.toUpperCase() === expectedKidNumber.toUpperCase()) {
      stopCamera();
      onVerified();
    } else {
      setError("This code doesn't match this patient's K-ID.");
    }
  };

  useEffect(() => {
    if (!open || !supportsCameraScan || !window.BarcodeDetector) return;

    let cancelled = false;
    const detector = new window.BarcodeDetector({ formats: ["qr_code"] });

    const scanLoop = async () => {
      if (cancelled || !videoRef.current) return;
      try {
        const codes = await detector.detect(videoRef.current);
        if (codes.length > 0) {
          verifyCode(codes[0].rawValue);
          if (cancelled) return;
        }
      } catch {
        // Transient decode errors are expected between frames; keep scanning.
      }
      frameRef.current = requestAnimationFrame(scanLoop);
    };

    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: "environment" } })
      .then((stream) => {
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
        setCameraStatus("ready");
        frameRef.current = requestAnimationFrame(scanLoop);
      })
      .catch(() => {
        if (!cancelled) setCameraStatus("denied");
      });

    return () => {
      cancelled = true;
      stopCamera();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, expectedKidNumber]);

  const handleClose = () => {
    stopCamera();
    setError("");
    setManualCode("");
    setCameraStatus("starting");
    onClose();
  };

  const handleManualSubmit = (e: FormEvent) => {
    e.preventDefault();
    verifyCode(manualCode);
  };

  return (
    <Modal open={open} onClose={handleClose} title="Scan Patient QR Code">
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Ask the patient to open their QR code and hold it up to the camera to confirm consent.
        </p>

        {supportsCameraScan && cameraStatus !== "denied" && (
          <div className="overflow-hidden rounded-xl border border-border bg-black">
            <video ref={videoRef} muted playsInline className="aspect-square w-full object-cover" />
          </div>
        )}

        {supportsCameraScan && cameraStatus === "starting" && (
          <p className="text-xs text-muted-foreground">Starting camera…</p>
        )}
        {supportsCameraScan && cameraStatus === "denied" && (
          <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-800">
            <HugeiconsIcon icon={AlertCircleIcon} size={15} className="mt-0.5 shrink-0" />
            <span>Camera access was denied. Enter the code shown on the patient&apos;s device instead.</span>
          </div>
        )}
        {!supportsCameraScan && (
          <div className="flex items-start gap-2 rounded-lg border border-border bg-muted px-3.5 py-2.5 text-xs text-muted-foreground">
            <HugeiconsIcon icon={QrCodeScanIcon} size={15} className="mt-0.5 shrink-0" />
            <span>
              Camera scanning isn&apos;t supported in this browser. Enter the code shown on the
              patient&apos;s device instead.
            </span>
          </div>
        )}

        <form onSubmit={handleManualSubmit} className="space-y-1.5">
          <Label>Or enter the code manually</Label>
          <div className="flex gap-2">
            <Input
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              placeholder="KID-20260001"
              className="flex-1"
            />
            <Button type="submit" variant="outline" className="h-auto shrink-0 rounded-full px-4">
              Verify
            </Button>
          </div>
          {error && <p className="text-xs text-destructive">{error}</p>}
        </form>

        <div className="flex justify-end pt-1">
          <Button
            type="button"
            variant="ghost"
            className="h-auto rounded-full px-4 py-2.5"
            onClick={handleClose}
          >
            Cancel
          </Button>
        </div>
      </div>
    </Modal>
  );
}
