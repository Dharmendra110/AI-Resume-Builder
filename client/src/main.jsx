import { StrictMode } from "react";

import { createRoot } from "react-dom/client";

import { BrowserRouter } from "react-router";

import ErrorBoundary from "./components/common/ErrorBoundary.jsx";

import { Provider } from "react-redux";

import store from "./app/store.js";

import AuthInitializer from "./features/auth/AuthInitializer.jsx";

import AccountResumeProvider from "./context/AccountResumeProvider.jsx";

import App from "./App.jsx";

// Local fonts
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";

// Phase 1 — Performance monitoring
import { initializePerformanceMonitoring } from "./performance/browserObserver.js";

// Phase 11 — Core Web Vitals
import { startWebVitals } from "./performance/webVitals.js";

// Global styles
import "./index.css";
import "./styles/print.css";
import "./styles/workspace.css";

// Initialize before React rendering
initializePerformanceMonitoring();

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <Provider store={store}>
          <AuthInitializer />

          <AccountResumeProvider>
            <App />
          </AccountResumeProvider>
        </Provider>
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>,
);

// Optional Core Web Vitals diagnostics
void startWebVitals();
