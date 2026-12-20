import { API_BASE_URL, ENDPOINTS } from "./endpoint.js";

import { PERFORMANCE_ENABLED } from "../performance/performanceConfig.js";

import {
  startMeasurement,
  endMeasurement,
} from "../performance/performanceMonitor.js";

import { withAuthLock, getExpectedAccount } from "./authSession.js";

export class ApiClientError extends Error {
  constructor(
    message,
    {
      statusCode = 0,
      code = "REQUEST_FAILED",
      errors = [],
      requestId = null,
    } = {},
  ) {
    super(message);

    this.name = "ApiClientError";
    this.statusCode = statusCode;
    this.code = code;
    this.errors = errors;
    this.requestId = requestId;
  }
}

let refreshPromise = null;

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

const REFRESHABLE_ERRORS = new Set(["AUTH_REQUIRED", "INVALID_ACCESS_TOKEN"]);

function canRecoverAuth(error) {
  return error.statusCode === 401 && REFRESHABLE_ERRORS.has(error.code);
}

const NO_REFRESH_ENDPOINTS = new Set([
  ENDPOINTS.LOGIN,
  ENDPOINTS.REGISTER,
  ENDPOINTS.REFRESH,
  ENDPOINTS.LOGOUT,
]);

function assertTrustedApiUrl(url) {
  if (typeof url !== "string" || !url.trim()) {
    throw new ApiClientError("API endpoint is not configured.", {
      code: "INVALID_API_ENDPOINT",
    });
  }

  let base;
  let target;

  try {
    base = new URL(API_BASE_URL, window.location.origin);

    target = new URL(url, window.location.origin);
  } catch {
    throw new ApiClientError("Invalid API endpoint URL.", {
      code: "INVALID_API_ENDPOINT",
    });
  }

  const prefix = base.pathname.replace(/\/+$/, "");

  if (
    target.origin !== base.origin ||
    !target.pathname.startsWith(`${prefix}/`) ||
    target.username ||
    target.password
  ) {
    throw new ApiClientError("Untrusted API destination.", {
      code: "UNTRUSTED_API_ENDPOINT",
    });
  }

  return target.href;
}
async function requestInternal(
  url,
  { method = "GET", body, headers = {}, signal } = {},
) {
  // Validate and normalize the API destination.

  const trustedUrl = assertTrustedApiUrl(url);

  const requestHeaders = new Headers(headers);

  requestHeaders.set("Accept", "application/json");

  if (!SAFE_METHODS.has(method)) {
    requestHeaders.set("X-CSRF-Token", "resume-app");
  }

  if (body !== undefined) {
    requestHeaders.set("Content-Type", "application/json");
  }

  let response;

  try {
    response = await fetch(trustedUrl, {
      method,

      headers: requestHeaders,

      credentials: "include",

      cache: "no-store",
      redirect: "error",

      signal,

      ...(body !== undefined && {
        body: JSON.stringify(body),
      }),
    });
  } catch (error) {
    if (signal?.aborted || error.name === "AbortError") {
      throw error;
    }

    throw new ApiClientError("Unable to connect to the server.", {
      code: "NETWORK_ERROR",
    });
  }

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok || data?.success === false) {
    throw new ApiClientError(
      data?.message || `HTTP Error: ${response.status}`,

      {
        statusCode: response.status,

        code: data?.code || "HTTP_ERROR",

        errors: data?.errors ?? [],

        requestId: data?.requestId ?? response.headers.get("X-Request-ID"),
      },
    );
  }

  if (data === null) {
    throw new ApiClientError("Invalid server response.", {
      code: "INVALID_RESPONSE",
      statusCode: response.status,
    });
  }

  return data;
}

// =====================================
// NETWORK PERFORMANCE MONITORING
// =====================================

function getRequestCategory(url) {
  try {
    const pathname = new URL(url, window.location.origin).pathname;

    if (/\/api\/v1\/resumes\/[^/]+$/.test(pathname)) {
      return "resume-detail";
    }

    if (pathname.endsWith("/api/v1/resumes")) {
      return "resume-list";
    }

    if (pathname.includes("/api/v1/auth/")) {
      return "auth";
    }

    if (pathname.includes("/api/v1/ai/")) {
      return "ai";
    }

    if (pathname.includes("/api/v1/ats/")) {
      return "ats";
    }

    return "other";
  } catch {
    return "unknown";
  }
}

async function request(url, options = {}) {
  if (!PERFORMANCE_ENABLED) {
    return requestInternal(url, options);
  }

  const method = String(options.method ?? "GET").toUpperCase();

  const category = getRequestCategory(url);

  const startedAt = startMeasurement();

  let outcome = "success";

  let statusCode = null;

  try {
    return await requestInternal(url, options);
  } catch (error) {
    outcome =
      options.signal?.aborted || error.name === "AbortError"
        ? "aborted"
        : "error";

    statusCode = error.statusCode ?? null;

    throw error;
  } finally {
    endMeasurement(`api:${method}:${category}`, startedAt, {
      method,
      category,
      outcome,
      statusCode,
    });
  }
}
// =====================================
// SINGLE-FLIGHT REFRESH
// =====================================

function refreshWithoutLock() {
  if (!refreshPromise) {
    refreshPromise = request(ENDPOINTS.REFRESH, {
      method: "POST",
    }).finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
}

export function refreshAuthSession() {
  return withAuthLock(async () => {
    // Another tab may already have refreshed.

    try {
      return await request(ENDPOINTS.ME);
    } catch (error) {
      if (!canRecoverAuth(error)) {
        throw error;
      }
    }

    return refreshWithoutLock();
  });
}

function notifySessionExpired() {
  window.dispatchEvent(new Event("auth:expired"));
}

// =====================================
// PUBLIC API REQUEST
// =====================================

export async function apiRequest(url, options = {}) {
  const accountId = options.expectedAccountId ?? getExpectedAccount();

  const method = String(options.method ?? "GET").toUpperCase();

  const isAuthOperation = NO_REFRESH_ENDPOINTS.has(url);

  const isMeRequest = url === ENDPOINTS.ME;

  if (!isAuthOperation && !SAFE_METHODS.has(method) && !accountId) {
    throw new ApiClientError("Verify your account before continuing.", {
      statusCode: 401,
      code: "AUTH_REQUIRED",
    });
  }

  const headers = new Headers(options.headers);

  if (accountId && !isAuthOperation && !isMeRequest) {
    headers.set("X-Expected-Account", accountId);
  }

  const requestOptions = {
    ...options,
    method,
    headers,
  };

  function handleAccountError(error) {
    if (error.code === "ACCOUNT_CHANGED") {
      window.dispatchEvent(new Event("auth:changed"));
    }
  }

  try {
    return await request(url, requestOptions);
  } catch (error) {
    handleAccountError(error);

    if (
      !canRecoverAuth(error) ||
      isAuthOperation ||
      options.retryAuth === false ||
      options.signal?.aborted
    ) {
      throw error;
    }

    try {
      await withAuthLock(async () => {
        options.signal?.throwIfAborted();

        // Check the current access cookie.
        // Another tab may already have refreshed.

        try {
          const result = await request(ENDPOINTS.ME);

          const activeId = result.data.user.id;

          if (accountId && activeId !== accountId) {
            throw new ApiClientError("The active account has changed.", {
              statusCode: 409,
              code: "ACCOUNT_CHANGED",
            });
          }

          return;
        } catch (probeError) {
          if (!canRecoverAuth(probeError)) {
            throw probeError;
          }
        }

        const refreshed = await refreshWithoutLock();

        if (accountId && refreshed.data.user.id !== accountId) {
          throw new ApiClientError("The active account has changed.", {
            statusCode: 409,
            code: "ACCOUNT_CHANGED",
          });
        }
      });
    } catch (refreshError) {
      handleAccountError(refreshError);

      if (
        refreshError.statusCode === 401 &&
        getExpectedAccount() === accountId
      ) {
        notifySessionExpired();
      }

      throw refreshError;
    }

    options.signal?.throwIfAborted();

    // Retry outside the lock.

    try {
      return await request(url, requestOptions);
    } catch (finalError) {
      handleAccountError(finalError);

      if (finalError.statusCode === 401 && getExpectedAccount() === accountId) {
        notifySessionExpired();
      }

      throw finalError;
    }
  }
}
export const apiGet = (url, options = {}) =>
  apiRequest(url, {
    ...options,
    method: "GET",
  });

export const apiPost = (url, body, options = {}) =>
  apiRequest(url, {
    ...options,
    method: "POST",
    body,
  });

export const apiPut = (url, body, options = {}) =>
  apiRequest(url, {
    ...options,
    method: "PUT",
    body,
  });

export const apiPatch = (url, body, options = {}) =>
  apiRequest(url, {
    ...options,
    method: "PATCH",
    body,
  });

export const apiDelete = (url, options = {}) =>
  apiRequest(url, {
    ...options,
    method: "DELETE",
  });
