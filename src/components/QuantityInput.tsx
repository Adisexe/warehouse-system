import { inputClass } from "../ui";

type QuantityInputProps = {
  value: number;
  onChange: (value: number) => void;
  max?: number;
  id?: string;
};

export function QuantityInput({
  value,
  onChange,
  max,
  id = "quantity",
}: QuantityInputProps) {
  function setNext(next: number) {
    const parsed = Number.isFinite(next) ? Math.floor(next) : 1;
    const minClamped = Math.max(1, parsed);
    onChange(max != null ? Math.min(minClamped, max) : minClamped);
  }

  const qtyBtn =
    "inline-flex size-11 shrink-0 items-center justify-center rounded-lg border border-transparent bg-[#e8edf2] text-xl transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <div className="flex max-w-[220px] items-center gap-2">
      <button
        type="button"
        className={qtyBtn}
        onClick={() => setNext(value - 1)}
        aria-label="Decrease quantity"
        disabled={value <= 1}
      >
        −
      </button>
      <input
        id={id}
        className={`${inputClass} text-center`}
        type="number"
        min={1}
        max={max}
        value={value}
        onChange={(event) => setNext(Number(event.target.value))}
      />
      <button
        type="button"
        className={qtyBtn}
        onClick={() => setNext(value + 1)}
        aria-label="Increase quantity"
        disabled={max != null && value >= max}
      >
        +
      </button>
    </div>
  );
}
