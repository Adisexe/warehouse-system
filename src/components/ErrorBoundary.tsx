import { Component } from "react";
import type { ErrorInfo, ReactNode } from "react";
import { btnPrimary, emptyClass } from "../ui";

type Props = { children: ReactNode };
type State = { message: string };

export class ErrorBoundary extends Component<Props, State> {
  state: State = { message: "" };

  static getDerivedStateFromError(error: Error): State {
    return { message: error.message || "Unexpected error" };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(error, info);
  }

  render() {
    if (!this.state.message) {
      return this.props.children;
    }

    return (
      <main className="mx-auto w-[min(960px,calc(100%-2rem))] py-6">
        <div className={emptyClass}>
          <p>
            <strong>Something went wrong.</strong>
          </p>
          <p className="text-muted">{this.state.message}</p>
          <button
            type="button"
            className={btnPrimary}
            onClick={() => window.location.reload()}
          >
            Reload
          </button>
        </div>
      </main>
    );
  }
}
