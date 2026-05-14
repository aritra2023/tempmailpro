import { Component, type ReactNode } from "react";

interface Props { children: ReactNode }
interface State { hasError: boolean; message: string }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: "" };

  static getDerivedStateFromError(error: unknown): State {
    return {
      hasError: true,
      message: error instanceof Error ? error.message : "Something went wrong.",
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center px-4">
          <div className="glass-card rounded-lg p-8 max-w-sm w-full text-center space-y-4">
            <span className="material-symbols-outlined text-5xl" style={{ color: "var(--error)" }}>
              error
            </span>
            <h2 className="text-lg font-semibold">App crashed</h2>
            <p className="text-sm" style={{ color: "var(--on-surface-variant)" }}>
              {this.state.message}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 rounded-full text-sm font-semibold text-white premium-glow"
              style={{ backgroundColor: "var(--primary-container)" }}
            >
              Reload App
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
