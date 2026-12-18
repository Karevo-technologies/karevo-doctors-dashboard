"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import jsQR from "jsqr";
import { HugeiconsIcon } from "@hugeicons/react";
import { AlertCircleIcon } from "@hugeicons/core-free-icons";
import { Modal } from "@/components/common/Modal";
import { Button } from "@/components/common/Button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { api, ApiError, type VisitView } from "@/lib/api";

interface ScanPatientQrModalProps {
  open: boolean;
  onClose: () => void;
  /**
   * Optional: the K-ID this scan should match (when opened from a patient's
   * page). Without it, any patient's visit QR is accepted.
   */
  expectedKidNumber?: string;
  onVerified: (visit: VisitView) => void;
}

const hasCamera = () => typeof navigator !== "undefined" && !!navigator.mediaDevices?.getUserMedia;

// Checks a patient in by scanning the visit QR on their own device
// (POST /org/visits). That grants this organisation 2 hours of access to
// their records. Decodes with the browser's BarcodeDetector where available
// and falls back to jsQR (Chrome/Edge on Windows have no BarcodeDetector).
export function ScanPatientQrModal({ open, onClose, expectedKidNumber, onVerified }: ScanPatientQrModalProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const frameRef = useRef<number | null>(null);
  const [cameraStatus, setCameraStatus] = useState<"starting" | "ready" | "denied">("starting");
  const [manualCode, setManualCode] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  // Bumped to restart the camera after a failed scan.
  const [attempt, setAttempt] = useState(0);

  const stopCamera = () => {
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  };

  const redeem = async (rawValue: string) => {
    const code = rawValue.trim();
    if (!code) return;
    stopCamera();
    setError("");
    setSubmitting(true);
    try {
      const visit = await api<VisitView>("/org/visits", { method: "POST", body: { code } });
      if (expectedKidNumber && visit.patient.karevoId.toUpperCase() !== expectedKidNumber.toUpperCase()) {
        setError(
          `That QR belongs to ${visit.patient.name} (${visit.patient.karevoId}), not this patient. They've been checked in anyway.`,
        );
        return;
      }
      setManualCode("");
      onVerified(visit);
    } catch (err) {
      setError(err instanceof ApiError ? err.display : "Couldn't check the patient in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (!open || !hasCamera()) return;

    let cancelled = false;
    const detector =
      typeof window !== "undefined" && window.BarcodeDetector
        ? new window.BarcodeDetector({ formats: ["qr_code"] })
        : null;

    const decodeFrame = async (video: HTMLVideoElement): Promise<string | null> => {
      if (detector) {
        const codes = await detector.detect(video);
        return codes[0]?.rawValue ?? null;
      }
      if (!video.videoWidth) return null;
      const canvas = (canvasRef.current ??= document.createElement("canvas"));
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return null;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
      return jsQR(img.data, img.width, img.height, { inversionAttempts: "dontInvert" })?.data ?? null;
    };

    const scanLoop = async () => {
      if (cancelled || !videoRef.current) return;
      try {
        const value = await decodeFrame(videoRef.current);
        if (value && !cancelled) {
          redeem(value);
          return;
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
  }, [open, attempt]);

  const handleClose = () => {
    stopCamera();
    setError("");
    setManualCode("");
    setCameraStatus("starting");
    onClose();
  };

  const handleManualSubmit = (e: FormEvent) => {
    e.preventDefault();
    redeem(manualCode);
  };

  const scanning = cameraStatus !== "denied" && !submitting && !error;

  return (
    <Modal open={open} onClose={handleClose} title="Scan Patient Visit QR">
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Ask the patient to open <span className="font-medium text-foreground">Show Visit QR</span> in
          their Karevo app and hold it up to the camera. This gives your organisation 2 hours of access to
          their records.
        </p>

        {hasCamera() && cameraStatus !== "denied" && (
          <div className="relative overflow-hidden rounded-xl border border-border bg-black">
            <video ref={videoRef} muted playsInline className="aspect-square w-full object-cover" />
            {!scanning && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/60 text-sm font-medium text-white">
                {submitting ? "Checking in…" : "Scan paused"}
              </div>
            )}
          </div>
        )}

        {hasCamera() && cameraStatus === "starting" && (
          <p className="text-xs text-muted-foreground">Starting camera…</p>
        )}
        {(!hasCamera() || cameraStatus === "denied") && (
          <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-800">
            <HugeiconsIcon icon={AlertCircleIcon} size={15} className="mt-0.5 shrink-0" />
            <span>Camera isn&apos;t available. Paste the code from the patient&apos;s device instead.</span>
          </div>
        )}

        {error && (
          <div className="space-y-2">
            <p className="text-xs text-destructive">{error}</p>
            {hasCamera() && cameraStatus !== "denied" && (
              <Button
                type="button"
                variant="outline"
                className="h-auto rounded-full px-4 py-2"
                onClick={() => {
                  setError("");
                  setAttempt((n) => n + 1);
                }}
              >
                Scan again
              </Button>
            )}
          </div>
        )}

        <form onSubmit={handleManualSubmit} className="space-y-1.5">
          <Label>Or paste the code manually</Label>
          <div className="flex gap-2">
            <Input
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              placeholder="kvv1.…"
              className="flex-1"
              disabled={submitting}
            />
            <Button
              type="submit"
              variant="outline"
              loading={submitting}
              className="h-auto shrink-0 rounded-full px-4"
            >
              Check in
            </Button>
          </div>
        </form>

        <div className="flex justify-end pt-1">
          <Button type="button" variant="ghost" className="h-auto rounded-full px-4 py-2.5" onClick={handleClose}>
            Cancel
          </Button>
        </div>
      </div>
    </Modal>
  );
}
