import { useCallback, useEffect, useState } from "react";
import type { ComponentType, FormEvent } from "react";
import { ProductCard } from "../components/ProductCard";
import { QuantityInput } from "../components/QuantityInput";
import { ScannerField } from "../components/ScannerField";
import { useToast } from "../context/ToastContext";
import { useWarehouse } from "../context/WarehouseContext";
import { useUsbScanner } from "../hooks/useUsbScanner";
import type { Product } from "../types";
import {
  btnSecondary,
  btnSuccess,
  btnWarning,
  cardClass,
  fieldLabel,
  inputClass,
  kicker,
} from "../ui";
import { isValidBarcode, normalizeBarcode } from "../utils/barcode";
import { formatQty } from "../utils/format";

type MovementPageProps = {
  mode: "in" | "out";
};

type ScannerProps = {
  stream: MediaStream;
  onScan: (barcode: string) => void;
  onClose: () => void;
};

export function MovementPage({ mode }: MovementPageProps) {
  const { findByBarcode, receive, issue, addProduct } = useWarehouse();
  const { showToast } = useToast();

  const [code, setCode] = useState("");
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [Scanner, setScanner] = useState<ComponentType<ScannerProps> | null>(null);
  const [product, setProduct] = useState<Product | null>(null);
  const [unknown, setUnknown] = useState(false);
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState("");
  const [newName, setNewName] = useState("");
  const [newLocation, setNewLocation] = useState("");
  const [newMin, setNewMin] = useState(5);

  const isReceive = mode === "in";

  const applyCode = useCallback(
    (raw: string) => {
      const barcode = normalizeBarcode(raw);
      if (!isValidBarcode(barcode)) {
        showToast("error", "Code is too short.");
        return;
      }

      setCode(barcode);
      const found = findByBarcode(barcode);

      if (found) {
        setProduct(found);
        setUnknown(false);
        setQty(1);
        setNote("");
        return;
      }

      setProduct(null);
      setQty(1);
      setNote("");

      if (isReceive) {
        setUnknown(true);
        setNewName("");
        setNewLocation("");
        setNewMin(5);
        return;
      }

      setUnknown(false);
      showToast("error", `No product with code ${barcode}. Receive it first.`);
    },
    [findByBarcode, isReceive, showToast],
  );

  useUsbScanner(applyCode, { enabled: !cameraStream });

  async function openCamera() {
    let media: MediaStream | null = null;

    try {
      media = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
    } catch {
      try {
        media = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
      } catch {
        showToast(
          "error",
          "Camera blocked. Allow access and use HTTPS.",
        );
        return;
      }
    }

    try {
      const module = await import("../components/CameraScanner");
      setScanner(() => module.CameraScanner);
      setCameraStream(media);
    } catch {
      media.getTracks().forEach((track) => track.stop());
      showToast("error", "Couldn't load the camera.");
    }
  }

  function closeCamera() {
    cameraStream?.getTracks().forEach((track) => track.stop());
    setCameraStream(null);
    setScanner(null);
  }

  useEffect(() => {
    return () => {
      cameraStream?.getTracks().forEach((track) => track.stop());
    };
  }, [cameraStream]);

  function resetForm() {
    setProduct(null);
    setUnknown(false);
    setCode("");
    setQty(1);
    setNote("");
    setNewName("");
    setNewLocation("");
    setNewMin(5);
  }

  function handleConfirm(event: FormEvent) {
    event.preventDefault();
    if (!product) {
      return;
    }

    try {
      if (isReceive) {
        const updated = receive(product.barcode, qty, note);
        showToast(
          "success",
          `Received ${formatQty(qty)}, stock: ${formatQty(updated.quantity)}`,
        );
      } else {
        const updated = issue(product.barcode, qty, note);
        showToast(
          "success",
          `Issued ${formatQty(qty)}, stock: ${formatQty(updated.quantity)}`,
        );
      }
      resetForm();
    } catch (error) {
      showToast(
        "error",
        error instanceof Error ? error.message : "Couldn't save.",
      );
    }
  }

  function handleCreate(event: FormEvent) {
    event.preventDefault();
    if (!newName.trim()) {
      showToast("error", "Enter a product name.");
      return;
    }

    try {
      addProduct({
        barcode: code,
        name: newName,
        location: newLocation,
        minQuantity: Number.isFinite(newMin) ? Math.max(0, Math.floor(newMin)) : 0,
        quantity: qty,
        note,
      });
      showToast(
        "success",
        `Added "${newName.trim()}" (${formatQty(qty)} received).`,
      );
      resetForm();
    } catch (error) {
      showToast(
        "error",
        error instanceof Error ? error.message : "Couldn't add the product.",
      );
    }
  }

  const liveProduct = product
    ? (findByBarcode(product.barcode) ?? product)
    : null;
  const cannotIssue = !isReceive && liveProduct != null && liveProduct.quantity === 0;

  return (
    <section className="grid gap-4">
      <div>
        <p className={kicker}>{isReceive ? "Inbound" : "Outbound"}</p>
        <h1 className="mb-1 text-[1.6rem] font-semibold tracking-tight">
          {isReceive ? "Receive" : "Issue"}
        </h1>
        <p className="text-muted">
          {isReceive
            ? "Scan an item, enter the quantity, and add it to stock."
            : "Scan an item, enter the quantity, and take it off stock."}
        </p>
      </div>

      <ScannerField
        value={code}
        onChange={setCode}
        onSubmitCode={applyCode}
        onOpenCamera={() => void openCamera()}
      />

      {liveProduct && (
        <form className={`${cardClass} grid gap-3 p-4`} onSubmit={handleConfirm}>
          <ProductCard product={liveProduct} />

          {cannotIssue ? (
            <>
              <p className="rounded-lg bg-danger-soft px-3 py-2.5 text-danger">
                This item is out of stock.
              </p>
              <button type="button" className={btnSecondary} onClick={resetForm}>
                Cancel
              </button>
            </>
          ) : (
            <>
              <div className="grid gap-1.5">
                <label className={fieldLabel} htmlFor="quantity">
                  Quantity
                </label>
                <QuantityInput
                  value={qty}
                  onChange={setQty}
                  max={isReceive ? undefined : liveProduct.quantity}
                />
              </div>
              <div className="grid gap-1.5">
                <label className={fieldLabel} htmlFor="note">
                  Note (optional)
                </label>
                <input
                  id="note"
                  className={inputClass}
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="delivery, return..."
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="submit"
                  className={isReceive ? btnSuccess : btnWarning}
                >
                  {isReceive ? "Receive into stock" : "Issue from stock"}
                </button>
                <button type="button" className={btnSecondary} onClick={resetForm}>
                  Cancel
                </button>
              </div>
            </>
          )}
        </form>
      )}

      {unknown && isReceive && (
        <form className={`${cardClass} grid gap-3 p-4`} onSubmit={handleCreate}>
          <p className="rounded-lg bg-info-soft px-3 py-2.5 text-navy">
            No product exists for code{" "}
            <span className="font-mono text-[0.92em]">{code}</span>. Fill in the
            details to add it during this receipt.
          </p>
          <div className="grid gap-1.5">
            <label className={fieldLabel} htmlFor="new-name">
              Name
            </label>
            <input
              id="new-name"
              className={inputClass}
              value={newName}
              onChange={(event) => setNewName(event.target.value)}
              placeholder="Stretch wrap 3 kg"
              required
            />
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <div className="grid gap-1.5">
              <label className={fieldLabel} htmlFor="new-location">
                Location
              </label>
              <input
                id="new-location"
                className={inputClass}
                value={newLocation}
                onChange={(event) => setNewLocation(event.target.value)}
                placeholder="A-01-02"
              />
            </div>
            <div className="grid gap-1.5">
              <label className={fieldLabel} htmlFor="new-min">
                Minimum stock
              </label>
              <input
                id="new-min"
                className={inputClass}
                type="number"
                min={0}
                value={newMin}
                onChange={(event) => setNewMin(Number(event.target.value))}
              />
            </div>
          </div>
          <div className="grid gap-1.5">
            <label className={fieldLabel} htmlFor="receipt-quantity">
              Receipt quantity
            </label>
            <QuantityInput id="receipt-quantity" value={qty} onChange={setQty} />
          </div>
          <div className="grid gap-1.5">
            <label className={fieldLabel} htmlFor="new-note">
              Note (optional)
            </label>
            <input
              id="new-note"
              className={inputClass}
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="submit" className={btnSuccess}>
              Add and receive
            </button>
            <button type="button" className={btnSecondary} onClick={resetForm}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {cameraStream && Scanner && (
        <Scanner
          stream={cameraStream}
          onScan={(barcode) => {
            closeCamera();
            applyCode(barcode);
          }}
          onClose={closeCamera}
        />
      )}
    </section>
  );
}
