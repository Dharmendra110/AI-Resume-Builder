import { useMemo } from "react";

import { useSelector } from "react-redux";

import useAuthActions from "./useAuthActions.js";

import {
  selectAuthUser,
  selectAuthStatus,
  selectAuthError,
  selectIsAuthenticated,
  selectIsAuthLoading,
} from "../features/auth/authSelectors.js";

export default function useAuth() {
  const user = useSelector(selectAuthUser);

  const status = useSelector(selectAuthStatus);

  const error = useSelector(selectAuthError);

  const isAuthenticated = useSelector(selectIsAuthenticated);

  const isLoading = useSelector(selectIsAuthLoading);

  const actions = useAuthActions();

  return useMemo(
    () => ({
      user,
      status,
      error,
      isAuthenticated,
      isLoading,
      ...actions,
    }),
    [user, status, error, isAuthenticated, isLoading, actions],
  );
}
