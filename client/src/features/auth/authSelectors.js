export const selectAuthState = (state) => state.auth;

export const selectAuthUser = (state) => state.auth.user;

export const selectAuthUserId = (state) => state.auth.user?.id ?? null;

export const selectAuthStatus = (state) => state.auth.status;

export const selectAuthError = (state) => state.auth.error;

export const selectIsAuthenticated = (state) =>
  state.auth.status === "authenticated";

export const selectIsAuthLoading = (state) => state.auth.status === "loading";
