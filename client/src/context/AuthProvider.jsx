import { useState, useEffect, useCallback, useMemo, useRef } from "react";

import AuthContext from "./authContext.js";

import {
  registerAPI,
  loginAPI,
  logoutAPI,
  getCurrentUserAPI,
  updateProfileAPI,
} from "../services/authService.js";

import {
  subscribeToAuthChanges,
  setExpectedAccount,
} from "../services/authSession.js";

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  const requestRef = useRef(null);

  // Cancel previous authentication request

  const cancelAuthCheck = useCallback(() => {
    requestRef.current?.abort();
    requestRef.current = null;
  }, []);

  // Clear current session

  const clearSession = useCallback(() => {
    cancelAuthCheck();

    setExpectedAccount(null);

    setUser(null);
    setError("");
    setStatus("guest");
  }, [cancelAuthCheck]);

  // Verify current authentication session

  const checkSession = useCallback(async () => {
    cancelAuthCheck();

    const controller = new AbortController();

    requestRef.current = controller;

    setExpectedAccount(null);

    setUser(null);
    setError("");
    setStatus("loading");

    try {
      const currentUser = await getCurrentUserAPI({
        signal: controller.signal,
      });

      if (controller.signal.aborted || requestRef.current !== controller) {
        return;
      }

      setExpectedAccount(currentUser.id);

      setUser(currentUser);
      setStatus("authenticated");

      return currentUser;
    } catch (err) {
      if (controller.signal.aborted || requestRef.current !== controller) {
        return;
      }

      if (err.statusCode === 401) {
        clearSession();
      } else {
        setUser(null);
        setError(err.message || "Unable to verify session.");
        setStatus("error");
      }
    } finally {
      if (requestRef.current === controller) {
        requestRef.current = null;
      }
    }
  }, [cancelAuthCheck, clearSession]);

  // Initialize authentication and subscribe to changes

  useEffect(() => {
    function handleExpired() {
      clearSession();
    }

    function handleAccountChanged() {
      checkSession();
    }

    const unsubscribe = subscribeToAuthChanges(() => {
      checkSession();
    });

    window.addEventListener("auth:expired", handleExpired);

    window.addEventListener("auth:changed", handleAccountChanged);

    checkSession();

    return () => {
      cancelAuthCheck();

      unsubscribe();

      window.removeEventListener("auth:expired", handleExpired);

      window.removeEventListener("auth:changed", handleAccountChanged);
    };
  }, [checkSession, clearSession, cancelAuthCheck]);

  // Login

  const login = useCallback(
    async (credentials) => {
      cancelAuthCheck();

      const currentUser = await loginAPI(credentials);

      setExpectedAccount(currentUser.id);

      setUser(currentUser);
      setError("");
      setStatus("authenticated");

      return currentUser;
    },
    [cancelAuthCheck],
  );

  // Register

  const register = useCallback(
    async (data) => {
      cancelAuthCheck();

      const currentUser = await registerAPI(data);

      setExpectedAccount(currentUser.id);

      setUser(currentUser);
      setError("");
      setStatus("authenticated");

      return currentUser;
    },
    [cancelAuthCheck],
  );

  // Logout

  const logout = useCallback(async () => {
    await logoutAPI();

    clearSession();
  }, [clearSession]);

  // Update profile

  const updateProfile = useCallback(async (data) => {
    const updated = await updateProfileAPI(data);

    setUser((previous) => (previous?.id === updated.id ? updated : previous));

    return updated;
  }, []);

  // Context value

  const value = useMemo(
    () => ({
      user,
      status,
      error,

      isAuthenticated: status === "authenticated",
      isLoading: status === "loading",

      login,
      register,
      logout,
      updateProfile,

      retryAuth: checkSession,
    }),
    [user, status, error, login, register, logout, updateProfile, checkSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthProvider;
