import { Component } from "react";

import {
  AlertTriangle,
  RefreshCw,
} from "lucide-react";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);

    this.state = {
      hasError: false,
    };
  }

  static getDerivedStateFromError() {
    return {
      hasError: true,
    };
  }

  componentDidCatch(error) {
    if (import.meta.env.DEV) {
      console.error(
        "Application rendering failed",
        error
      );
    }
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <main className="grid min-h-dvh place-items-center bg-slate-50 p-6">

        <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">

          <div className="mx-auto grid size-16 place-items-center rounded-2xl bg-amber-50">

            <AlertTriangle
              size={30}
              className="text-amber-600"
            />

          </div>

          <h1 className="mt-5 text-xl font-bold">
            Something went wrong
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-slate-500">
            An unexpected application error occurred.
            Reload the page to continue.
            Unsaved changes may be lost.
          </p>

          <button
            type="button"
            onClick={() =>
              window.location.reload()
            }
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-medium text-white"
          >
            <RefreshCw size={16}/>
            Reload Application
          </button>

        </section>

      </main>
    );
  }
}

export default ErrorBoundary;