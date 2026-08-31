import { useEffect, useRef } from "react";
import {
  BarcodeFormat,
  BrowserMultiFormatReader,
} from "@zxing/browser";
import { DecodeHintType } from "@zxing/library";
import { normalizeBarcode } from "../utils/barcode";

const SCAN_FORMATS = [
  BarcodeFormat.EAN_13,
  BarcodeFormat.EAN_8,
  BarcodeFormat.UPC_A,
  BarcodeFormat.UPC_E,
  BarcodeFormat.CODE_128,
  BarcodeFormat.CODE_39,
  BarcodeFormat.CODE_93,
  BarcodeFormat.CODABAR,
  BarcodeFormat.ITF,
  BarcodeFormat.QR_CODE,
  BarcodeFormat.DATA_MATRIX,
  BarcodeFormat.PDF_417,
  BarcodeFormat.AZTEC,
];

type CameraScannerProps = {
  stream: MediaStream;
  onScan: (barcode: string) => void;
  onClose: () => void;
};

export function CameraScanner({ stream, onScan, onClose }: CameraScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const onScanRef = useRef(onScan);

  useEffect(() => {
    onScanRef.current = onScan;
  }, [onScan]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  useEffect(() => {
    const player = videoRef.current;
    if (!player) {
      return;
    }

    let cancelled = false;
    let timer = 0;

    player.setAttribute("playsinline", "true");
    player.setAttribute("webkit-playsinline", "true");
    player.muted = true;
    player.srcObject = stream;

    const hints = new Map<DecodeHintType, unknown>();
    hints.set(DecodeHintType.POSSIBLE_FORMATS, SCAN_FORMATS);
    hints.set(DecodeHintType.TRY_HARDER, true);
    const reader = new BrowserMultiFormatReader(hints);

    function scanFrame() {
      if (cancelled) {
        return;
      }

      if (player && player.readyState >= 2 && player.videoWidth > 0) {
        try {
          const result = reader.decode(player);
          const text = normalizeBarcode(result.getText());
          if (text) {
            cancelled = true;
            onScanRef.current(text);
            return;
          }
        } catch {
          // no code in this frame
        }
      }

      timer = window.setTimeout(scanFrame, 180);
    }

    void player.play().finally(() => {
      if (!cancelled) {
        scanFrame();
      }
    });

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      player.srcObject = null;
    };
  }, [stream]);

  return (
    <div
      className="fixed inset-0 z-[9999] flex flex-col bg-black text-white"
      role="dialog"
      aria-modal="true"
      aria-label="Scan barcode"
    >
      <div className="flex items-center justify-between gap-3 px-3.5 py-3 pt-[max(12px,env(safe-area-inset-top))]">
        <strong>Scan barcode</strong>
        <button
          type="button"
          className="inline-flex h-11 items-center rounded-lg border border-white/80 bg-transparent px-3.5 text-sm font-semibold text-white hover:bg-white/10"
          onClick={onClose}
        >
          Close
        </button>
      </div>
      <p className="mx-3.5 mb-2.5 text-sm text-slate-400">
        Point the camera at a barcode or QR code.
      </p>
      <video
        ref={videoRef}
        playsInline
        muted
        autoPlay
        className="min-h-0 w-full flex-1 bg-black object-cover"
      />
    </div>
  );
}
