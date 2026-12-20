import { useMemo } from "react";

import { useDispatch } from "react-redux";

import {
  loginUser,
  registerUser,
  logoutUser,
  updateUserProfile,
  verifySession,
} from "../features/auth/authActions.js";

export default function useAuthActions() {
  const dispatch = useDispatch();

  return useMemo(
    () => ({
      login: (credentials) => dispatch(loginUser(credentials)),

      register: (data) => dispatch(registerUser(data)),

      logout: () => dispatch(logoutUser()),

      updateProfile: (data) => dispatch(updateUserProfile(data)),

      retryAuth: () => dispatch(verifySession()),
    }),
    [dispatch],
  );
}
