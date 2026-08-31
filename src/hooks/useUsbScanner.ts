import { useEffect } from "react";
import { normalizeBarcode } from "../utils/barcode";

const RAPID_GAP_MS = 45;
const IDLE_RESET_MS = 80;
const MIN_LENGTH = 3;

type Options = {
  enabled?: boolean;
};

// USB scanner types the code fast and ends with Enter
export function useUsbScanner(
  onScan: (barcode: string) => void,
  options: Options = {},
) {
  const enabled = options.enabled ?? true;

  useEffect(() => {
    if (!enabled) {
      return;
    }

    let buffer = "";
    let lastTime = 0;
    let rapid = false;

    function onKeyDown(event: KeyboardEvent) {
      if (event.ctrlKey || event.altKey || event.metaKey || event.isComposing) {
        return;
      }

      const target = event.target;
      if (
        target instanceof HTMLElement &&
        target.dataset.barcodeCapture === "true"
      ) {
        return;
      }

      const now = performance.now();
      const gap = now - lastTime;
      lastTime = now;

      if (event.key === "Enter" || event.key === "Tab") {
        if (buffer.length >= MIN_LENGTH && rapid) {
          event.preventDefault();
          onScan(normalizeBarcode(buffer));
        }
        buffer = "";
        rapid = false;
        return;
      }

      if (event.key.length !== 1) {
        return;
      }

      if (gap > IDLE_RESET_MS) {
        buffer = event.key;
        rapid = false;
        return;
      }

      if (gap <= RAPID_GAP_MS) {
        if (!rapid && buffer.length >= 1) {
          stripLeakedCharacters(buffer);
        }
        rapid = true;
        buffer += event.key;
        event.preventDefault();
      } else {
        buffer = event.key;
        rapid = false;
      }
    }

    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [enabled, onScan]);
}

function stripLeakedCharacters(leaked: string) {
  const active = document.activeElement;
  if (
    !(active instanceof HTMLInputElement) &&
    !(active instanceof HTMLTextAreaElement)
  ) {
    return;
  }

  if (!active.value.endsWith(leaked)) {
    return;
  }

  const nativeSetter = Object.getOwnPropertyDescriptor(
    active instanceof HTMLTextAreaElement
      ? HTMLTextAreaElement.prototype
      : HTMLInputElement.prototype,
    "value",
  )?.set;

  nativeSetter?.call(active, active.value.slice(0, -leaked.length));
  active.dispatchEvent(new Event("input", { bubbles: true }));
}
