import { useToast } from "../context/ToastContext";
import type { ToastType } from "../context/ToastContext";

const kinds: Record<
  ToastType,
  { title: string; icon: string; bar: string; iconWrap: string }
> = {
  success: {
    title: "Saved",
    icon: "check",
    bar: "bg-in",
    iconWrap: "bg-in-soft text-in",
  },
  error: {
    title: "Error",
    icon: "error",
    bar: "bg-danger",
    iconWrap: "bg-danger-soft text-danger",
  },
  info: {
    title: "Info",
    icon: "info",
    bar: "bg-navy",
    iconWrap: "bg-info-soft text-navy",
  },
};

function ToastIcon({ kind }: { kind: string }) {
  if (kind === "check") {
    return (
      <svg viewBox="0 0 20 20" className="size-4" fill="none" aria-hidden="true">
        <path
          d="M5 10.5 8.2 13.5 15 6.5"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (kind === "error") {
    return (
      <svg viewBox="0 0 20 20" className="size-4" fill="none" aria-hidden="true">
        <path
          d="M10 6.5v4.5M10 13.7h.01"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M10 3.5 17 16H3z"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 20 20" className="size-4" fill="none" aria-hidden="true">
      <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.7" />
      <path
        d="M10 9v4.5M10 6.6h.01"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ToastStack() {
  const { toasts, dismissToast } = useToast();

  if (toasts.length === 0) {
    return null;
  }

  return (
    <div
      className="fixed right-4 bottom-20 z-50 grid w-[min(22rem,calc(100%-2rem))] gap-2.5 md:bottom-4"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const look = kinds[toast.type];
        return (
          <div
            key={toast.id}
            className="animate-toast-in overflow-hidden rounded-xl bg-white shadow-toast ring-1 ring-slate-200/90"
            role="status"
          >
            <div className="flex">
              <div className={`w-1 shrink-0 ${look.bar}`} />
              <div className="min-w-0 flex-1">
                <div className="flex items-start gap-3 px-3.5 py-3.5">
                  <span
                    className={`mt-0.5 grid size-8 shrink-0 place-items-center rounded-full ${look.iconWrap}`}
                  >
                    <ToastIcon kind={look.icon} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-ink">{look.title}</p>
                    <p className="mt-0.5 text-sm leading-snug text-muted">
                      {toast.message}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="grid size-8 shrink-0 place-items-center rounded-md text-muted transition hover:bg-slate-100 hover:text-ink"
                    aria-label="Dismiss notification"
                    onClick={() => dismissToast(toast.id)}
                  >
                    <svg viewBox="0 0 20 20" className="size-4" fill="none" aria-hidden="true">
                      <path
                        d="M6 6l8 8M14 6l-8 8"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                      />
                    </svg>
                  </button>
                </div>
                <div className="h-0.5 bg-slate-100">
                  <div className={`h-full origin-left ${look.bar} animate-toast-bar`} />
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
