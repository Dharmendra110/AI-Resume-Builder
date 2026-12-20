import { apiRequest } from "../api.js";

import { ENDPOINTS } from "../endpoint.js";

import { getSessionScope } from "../authSession.js";

// Only these endpoints can be called
// without an authenticated account.

const PUBLIC_ENDPOINTS = new Set([ENDPOINTS.HEALTH, ENDPOINTS.READY]);

// ==========================================
// SERIALIZABLE ERROR
// ==========================================

function createError(status, code, message) {
  return {
    error: {
      status,

      data: {
        code,
        message,
      },
    },
  };
}

// ==========================================
// SESSION COMPARISON
// ==========================================

function isSameScope(left, right) {
  return Boolean(
    left &&
    right &&
    left.accountId === right.accountId &&
    left.epoch === right.epoch,
  );
}

// ==========================================
// BASE QUERY FACTORY
// ==========================================

export function createSecureBaseQuery({
  request = apiRequest,

  readSessionScope = getSessionScope,
} = {}) {
  return async function secureBaseQuery(args, api) {
    const {
      url,
      method = "GET",
      body,
      scope,
      publicRequest = false,
    } = args ?? {};

    const normalizedMethod = String(method).toUpperCase();

    // Validate request configuration.

    if (typeof url !== "string" || !url.trim()) {
      return createError(
        400,
        "INVALID_API_ENDPOINT",
        "API endpoint is required.",
      );
    }

    // Public requests are deliberately restricted.

    if (
      publicRequest &&
      (!PUBLIC_ENDPOINTS.has(url) || normalizedMethod !== "GET")
    ) {
      return createError(
        403,
        "PUBLIC_ENDPOINT_NOT_ALLOWED",
        "This endpoint requires a verified account.",
      );
    }

    const initialScope = readSessionScope();

    function isActiveScope() {
      return (
        isSameScope(scope, readSessionScope()) &&
        isSameScope(scope, api.getState().sessionScope)
      );
    }

    // ======================================
    // PRIVATE ACCOUNT VALIDATION
    // ======================================

    if (!publicRequest) {
      if (!initialScope.accountId) {
        return createError(
          401,
          "AUTH_REQUIRED",
          "Verify your account before continuing.",
        );
      }

      if (!isActiveScope()) {
        return createError(
          409,
          "ACCOUNT_CHANGED",
          "The active account has changed.",
        );
      }
    }

    // ======================================
    // EXECUTE EXISTING SECURE API CLIENT
    // ======================================

    try {
      api.signal.throwIfAborted();

      const response = await request(
        url,

        {
          method: normalizedMethod,

          body,

          signal: api.signal,

          ...(!publicRequest && {
            expectedAccountId: initialScope.accountId,
          }),

          ...(publicRequest && {
            retryAuth: false,
          }),
        },
      );

      api.signal.throwIfAborted();

      // Never accept an old account's response
      // after account scope has changed.

      if (!publicRequest && !isActiveScope()) {
        return createError(
          409,
          "ACCOUNT_CHANGED",
          "Discarded a stale account response.",
        );
      }

      return {
        data: response,
      };
    } catch (error) {
      // Request was cancelled.

      if (api.signal.aborted || error?.name === "AbortError") {
        return createError(
          "ABORTED",
          "REQUEST_ABORTED",
          "The request was cancelled.",
        );
      }

      // Account changed while request was pending.

      if (!publicRequest && !isActiveScope()) {
        return createError(
          409,
          "ACCOUNT_CHANGED",
          "Discarded a stale account response.",
        );
      }

      // Convert ApiClientError into a
      // Redux-serializable error object.

      return {
        error: {
          status: error?.statusCode > 0 ? error.statusCode : "FETCH_ERROR",

          data: {
            code: error?.code || "REQUEST_FAILED",

            message: error?.message || "Unable to complete request.",

            errors: Array.isArray(error?.errors) ? error.errors : [],

            requestId: error?.requestId ?? null,
          },
        },
      };
    }
  };
}

// Application base query.

const secureBaseQuery = createSecureBaseQuery();

export default secureBaseQuery;
