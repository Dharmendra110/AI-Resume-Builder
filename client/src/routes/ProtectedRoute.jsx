import { Link, Navigate, Outlet, useLocation } from "react-router";

import Loader from "../components/common/Loader.jsx";

import Button from "../components/common/Button.jsx";
import { useSelector } from "react-redux";

import useAuthActions from "../hooks/useAuthActions.js";

import {
  selectAuthStatus,
  selectAuthError,
  selectIsAuthenticated,
} from "../features/auth/authSelectors.js";

const ProtectedRoute = () => {
  const status = useSelector(selectAuthStatus);

  const error = useSelector(selectAuthError);

  const isAuthenticated = useSelector(selectIsAuthenticated);

  const { retryAuth } = useAuthActions();

  const location = useLocation();

  const from = location.pathname + location.search + location.hash;

  if (status === "loading") {
    return <Loader fullScreen message="Checking your session..." />;
  }

  if (status === "error") {
    return (
      <main className="grid min-h-dvh place-items-center bg-slate-50 p-5">
        <div className="w-full max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8">
          <h1 className="text-xl font-bold text-slate-900">
            Unable to verify session
          </h1>

          <p className="break-words text-sm leading-relaxed text-slate-500">
            {error || "Please check your connection."}
          </p>

          <Button fullWidth onClick={retryAuth}>
            Retry Connection
          </Button>

          <Link
            to="/login"
            state={{ from }}
            className="block rounded-lg border border-slate-200 px-4 py-3 text-sm font-semibold text-indigo-600 hover:bg-indigo-50"
          >
            Go to Sign In
          </Link>

          <Link
            to="/register"
            state={{ from }}
            className="block text-sm font-medium text-slate-600 hover:text-indigo-600"
          >
            Create an Account
          </Link>

          <Link to="/" className="block text-xs text-slate-500">
            Back to Home
          </Link>
        </div>
      </main>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from }} />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
