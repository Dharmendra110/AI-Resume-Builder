import { StrictMode } from "react";

import { createRoot } from "react-dom/client";

import { BrowserRouter } from "react-router";

import ErrorBoundary from "./components/common/ErrorBoundary.jsx";

import AuthProvider from "./context/AuthProvider.jsx";

import AccountResumeProvider from "./context/AccountResumeProvider.jsx";

import App from "./App.jsx";

import "./index.css";
import "./styles/print.css";
import "./styles/workspace.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <AccountResumeProvider>
            <App />
          </AccountResumeProvider>
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>,
);
