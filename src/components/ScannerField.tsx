import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { btnPrimary, btnSecondary, cardClass, fieldLabel, inputClass } from "../ui";
import { normalizeBarcode } from "../utils/barcode";
import { isMobileDevice } from "../utils/device";

type ScannerFieldProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmitCode: (barcode: string) => void;
  onOpenCamera: () => void;
  autoFocus?: boolean;
};

export function ScannerField({
  value,
  onChange,
  onSubmitCode,
  onOpenCamera,
  autoFocus = true,
}: ScannerFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [showCamera] = useState(() => isMobileDevice());

  useEffect(() => {
    if (autoFocus && value === "") {
      inputRef.current?.focus();
    }
  }, [autoFocus, value]);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    onSubmitCode(normalizeBarcode(value));
  }

  return (
    <form className={`${cardClass} grid gap-3 p-4`} onSubmit={handleSubmit}>
      <label className={fieldLabel} htmlFor="barcode-input">
        Barcode / QR
      </label>
      <div className="grid grid-cols-1 gap-2 md:grid-cols-[1fr_auto]">
        <input
          id="barcode-input"
          ref={inputRef}
          className={`${inputClass} font-mono text-[1.05rem] tracking-wide`}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Scan or type a code"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          data-barcode-capture="true"
        />
        <button type="submit" className={btnPrimary}>
          Look up
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5">
        {showCamera && (
          <button type="button" className={btnSecondary} onClick={onOpenCamera}>
            Scan with camera
          </button>
        )}
        <p className="text-[0.88rem] text-muted">
          {showCamera
            ? "Use the camera, or type the code if a scan fails."
            : "Click the field and scan. USB scanners type the code and press Enter."}
        </p>
      </div>
    </form>
  );
}
