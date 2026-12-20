import { apiGet, apiPost, apiPatch } from "./api.js";

import { ENDPOINTS } from "./endpoint.js";

import { withAuthLock, publishAuthChange } from "./authSession.js";

export function registerAPI(data) {
  return withAuthLock(async () => {
    const response = await apiPost(ENDPOINTS.REGISTER, data);

    publishAuthChange("register");

    return response.data.user;
  });
}

export function loginAPI(data) {
  return withAuthLock(async () => {
    const response = await apiPost(ENDPOINTS.LOGIN, data);

    publishAuthChange("login");

    return response.data.user;
  });
}

export function logoutAPI() {
  return withAuthLock(async () => {
    const response = await apiPost(ENDPOINTS.LOGOUT, undefined);

    publishAuthChange("logout");

    return response;
  });
}

export async function getCurrentUserAPI(options = {}) {
  const response = await apiGet(ENDPOINTS.ME, options);

  return response.data.user;
}

export async function updateProfileAPI(data, options = {}) {
  const response = await apiPatch(ENDPOINTS.PROFILE, data, options);

  return response.data.user;
}
