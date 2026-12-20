import {
  registerAPI,
  loginAPI,
  logoutAPI,
  getCurrentUserAPI,
  updateProfileAPI,
} from "../../services/authService.js";

import { setExpectedAccount } from "../../services/authSession.js";

import {
  sessionChecking,
  sessionAuthenticated,
  sessionGuest,
  sessionError,
  profileUpdated,
} from "./authSlice.js";

import { selectAuthState } from "./authSelectors.js";

// ========================================
// PUBLIC USER FIELDS
// ========================================

const PUBLIC_FIELDS = [
  "id",
  "name",
  "email",
  "role",
  "avatarUrl",
  "isActive",
  "isEmailVerified",
  "initials",
  "lastLoginAt",
  "createdAt",
  "updatedAt",
];

// ========================================
// SANITIZE USER
// ========================================

function publicUser(user) {
  if (typeof user?.id !== "string" || !user.id) {
    throw new Error("Invalid user response.");
  }

  return Object.fromEntries(
    PUBLIC_FIELDS.filter((key) => Object.hasOwn(user, key)).map((key) => [
      key,
      user[key],
    ]),
  );
}

// ========================================
// SESSION CHANGED ERROR
// ========================================

function sessionChanged() {
  return Object.assign(new Error("The active session has changed."), {
    code: "ACCOUNT_CHANGED",
  });
}

// ========================================
// AUTH ACTION FACTORY
// ========================================

export function createAuthActions({
  register = registerAPI,
  login = loginAPI,
  logout = logoutAPI,
  me = getCurrentUserAPI,
  profile = updateProfileAPI,
  setAccount = setExpectedAccount,
} = {}) {
  // Runtime objects remain outside Redux state.

  const runtimes = new WeakMap();

  function runtime(getState) {
    if (!runtimes.has(getState)) {
      runtimes.set(getState, {
        check: null,
        mutating: false,
        recheck: false,
        profile: null,
      });
    }

    return runtimes.get(getState);
  }

  // ======================================
  // CANCEL SESSION CHECK
  // ======================================

  function cancelCheck(ctx) {
    const check = ctx.check;

    ctx.check = null;

    check?.abort();
  }

  // ======================================
  // INVALIDATE CURRENT SESSION
  // ======================================

  function invalidate(dispatch, ctx) {
    cancelCheck(ctx);

    ctx.profile?.abort();

    setAccount(null);

    dispatch(sessionChecking());
  }

  // ======================================
  // AUTHENTICATE USER
  // ======================================

  function authenticate(dispatch, user) {
    const safeUser = publicUser(user);

    // Synchronize Phase 2 account scope.

    setAccount(safeUser.id);

    dispatch(sessionAuthenticated(safeUser));

    return safeUser;
  }

  // ======================================
  // CANCEL AUTH INITIALIZATION
  // ======================================

  const cancelSessionCheck = () => (_dispatch, getState) => {
    cancelCheck(runtime(getState));
  };

  // ======================================
  // VERIFY SESSION
  // ======================================

  const verifySession = () => async (dispatch, getState) => {
    const ctx = runtime(getState);

    if (ctx.mutating) {
      ctx.recheck = true;

      invalidate(dispatch, ctx);

      return;
    }

    invalidate(dispatch, ctx);

    const controller = new AbortController();

    ctx.check = controller;

    const isCurrent = () =>
      ctx.check === controller && !controller.signal.aborted;

    try {
      const user = await me({
        signal: controller.signal,
      });

      if (isCurrent()) {
        return authenticate(dispatch, user);
      }
    } catch (error) {
      if (!isCurrent()) return;

      setAccount(null);

      if (error.statusCode === 401) {
        dispatch(sessionGuest());
      } else {
        dispatch(sessionError(error.message || "Unable to verify session."));
      }
    } finally {
      if (ctx.check === controller) {
        ctx.check = null;
      }
    }
  };

  // ======================================
  // SESSION EXPIRATION
  // ======================================

  const handleSessionExpired = () => (dispatch, getState) => {
    const ctx = runtime(getState);

    // Prevent recursive session verification.

    if (!ctx.check) {
      return dispatch(verifySession());
    }
  };

  // ======================================
  // AUTH SESSION MUTATION
  // ======================================

  function mutateSession(kind, call) {
    return async (dispatch, getState) => {
      const ctx = runtime(getState);

      // Prevent duplicate authentication operations.

      if (ctx.mutating) {
        throw new Error("An authentication request is already in progress.");
      }

      ctx.mutating = true;

      ctx.recheck = false;

      cancelCheck(ctx);

      ctx.profile?.abort();

      // Preserve existing profile screen until logout completes.

      if (kind !== "logout") {
        invalidate(dispatch, ctx);
      }

      let result;

      let failure;

      let failed = false;

      try {
        result = await call();
      } catch (error) {
        failed = true;

        failure = error;
      }

      const mustRecheck = ctx.recheck || failed;

      ctx.mutating = false;

      ctx.recheck = false;

      // Reconcile with actual cookie session
      // after an authentication race or failure.

      if (mustRecheck) {
        const activeUser = await dispatch(verifySession());

        if (failed) {
          throw failure;
        }

        const currentStatus = selectAuthState(getState()).status;

        if (
          (kind === "logout" && activeUser) ||
          (kind !== "logout" && activeUser?.id !== result?.id) ||
          currentStatus === "error" ||
          currentStatus === "loading"
        ) {
          throw sessionChanged();
        }

        return kind === "logout" ? undefined : activeUser;
      }

      // Successful logout.

      if (kind === "logout") {
        setAccount(null);

        dispatch(sessionGuest());

        return;
      }

      // Successful login or registration.

      try {
        return authenticate(dispatch, result);
      } catch (error) {
        await dispatch(verifySession());

        throw error;
      }
    };
  }

  // ======================================
  // LOGIN USER
  // ======================================

  const loginUser = (credentials) =>
    mutateSession("login", () => login(credentials));

  // ======================================
  // REGISTER USER
  // ======================================

  const registerUser = (data) =>
    mutateSession("register", () => register(data));

  // ======================================
  // LOGOUT USER
  // ======================================

  const logoutUser = () => mutateSession("logout", logout);

  // ======================================
  // UPDATE USER PROFILE
  // ======================================

  const updateUserProfile = (data) => async (dispatch, getState) => {
    const ctx = runtime(getState);

    const { user, status, generation } = selectAuthState(getState());

    if (status !== "authenticated" || !user || ctx.mutating) {
      throw new Error("Verify your account before continuing.");
    }

    if (ctx.profile && !ctx.profile.signal.aborted) {
      throw new Error("A profile update is already in progress.");
    }

    const controller = new AbortController();

    ctx.profile = controller;

    try {
      const updated = publicUser(
        await profile(data, {
          signal: controller.signal,

          expectedAccountId: user.id,
        }),
      );

      const current = selectAuthState(getState());

      // Prevent old account responses
      // from updating the current account.

      if (
        controller.signal.aborted ||
        current.status !== "authenticated" ||
        current.generation !== generation ||
        current.user?.id !== user.id ||
        updated.id !== user.id
      ) {
        throw sessionChanged();
      }

      dispatch(
        profileUpdated({
          user: updated,
          generation,
        }),
      );

      return updated;
    } finally {
      if (ctx.profile === controller) {
        ctx.profile = null;
      }
    }
  };

  // ======================================
  // RETURN AUTH ACTIONS
  // ======================================

  return {
    verifySession,
    cancelSessionCheck,
    handleSessionExpired,
    loginUser,
    registerUser,
    logoutUser,
    updateUserProfile,
  };
}

// ========================================
// EXPORT AUTH ACTIONS
// ========================================

export const {
  verifySession,
  cancelSessionCheck,
  handleSessionExpired,
  loginUser,
  registerUser,
  logoutUser,
  updateUserProfile,
} = createAuthActions();
