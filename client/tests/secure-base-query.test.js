import test from "node:test";

import assert from "node:assert/strict";

import { createSecureBaseQuery } from "../src/services/rtk/secureBaseQuery.js";

import { ENDPOINTS } from "../src/services/endpoint.js";

import { ApiClientError } from "../src/services/api.js";

// ==========================================
// HELPERS
// ==========================================

function createScope(accountId = "user-a", epoch = 1) {
  return {
    accountId,
    epoch,
  };
}

function createQueryAPI(scope, controller = new AbortController()) {
  return {
    signal: controller.signal,

    getState: () => ({
      sessionScope: scope,
    }),
  };
}

// ==========================================
// PUBLIC HEALTH REQUEST
// ==========================================

test("public health request works without an account", async () => {
  const scope = createScope(null, 0);

  const query = createSecureBaseQuery({
    request: async () => ({
      success: true,

      data: {
        status: "alive",
      },
    }),

    readSessionScope: () => scope,
  });

  const result = await query(
    {
      url: ENDPOINTS.HEALTH,

      publicRequest: true,
    },

    createQueryAPI(scope),
  );

  assert.equal(result.data.data.status, "alive");
});

// ==========================================
// UNAUTHORIZED PUBLIC REQUEST
// ==========================================

test("private endpoints cannot be marked as public", async () => {
  const scope = createScope(null, 0);

  let calls = 0;

  const query = createSecureBaseQuery({
    request: async () => {
      calls++;

      return {};
    },

    readSessionScope: () => scope,
  });

  const result = await query(
    {
      url: ENDPOINTS.RESUMES,

      publicRequest: true,
    },

    createQueryAPI(scope),
  );

  assert.equal(result.error.status, 403);

  assert.equal(calls, 0);
});

// ==========================================
// PRIVATE REQUEST WITHOUT ACCOUNT
// ==========================================

test("guest private request is rejected before fetching", async () => {
  const scope = createScope(null, 0);

  let calls = 0;

  const query = createSecureBaseQuery({
    request: async () => {
      calls++;

      return {};
    },

    readSessionScope: () => scope,
  });

  const result = await query(
    {
      url: ENDPOINTS.RESUMES,

      scope,
    },

    createQueryAPI(scope),
  );

  assert.equal(result.error.status, 401);

  assert.equal(calls, 0);
});

// ==========================================
// EXPECTED ACCOUNT FORWARDING
// ==========================================

test("private request forwards account ID and abort signal", async () => {
  const scope = createScope();

  const controller = new AbortController();

  let capturedOptions;

  const query = createSecureBaseQuery({
    request: async (_url, options) => {
      capturedOptions = options;

      return {
        success: true,

        data: {
          id: "resume-1",
        },
      };
    },

    readSessionScope: () => scope,
  });

  const result = await query(
    {
      url: ENDPOINTS.RESUME_BY_ID("resume-1"),

      scope,
    },

    createQueryAPI(scope, controller),
  );

  assert.equal(
    capturedOptions.expectedAccountId,

    "user-a",
  );

  assert.equal(
    capturedOptions.signal,

    controller.signal,
  );

  assert.equal(
    result.data.data.id,

    "resume-1",
  );
});

// ==========================================
// STALE REQUEST ARGUMENTS
// ==========================================

test("stale account scope is rejected before fetching", async () => {
  const staleScope = createScope("user-a", 1);

  const activeScope = createScope("user-b", 2);

  let calls = 0;

  const query = createSecureBaseQuery({
    request: async () => {
      calls++;

      return {};
    },

    readSessionScope: () => activeScope,
  });

  const result = await query(
    {
      url: ENDPOINTS.RESUMES,

      scope: staleScope,
    },

    createQueryAPI(activeScope),
  );

  assert.equal(result.error.status, 409);

  assert.equal(calls, 0);
});

// ==========================================
// STALE RESPONSE
// ==========================================

test("response is discarded if account changes during request", async () => {
  const originalScope = createScope("user-a", 1);

  let activeScope = originalScope;

  const query = createSecureBaseQuery({
    request: async () => {
      activeScope = createScope("user-b", 2);

      return {
        success: true,

        data: {
          title: "Private resume",
        },
      };
    },

    readSessionScope: () => activeScope,
  });

  const result = await query(
    {
      url: ENDPOINTS.RESUMES,

      scope: originalScope,
    },

    createQueryAPI(originalScope),
  );

  assert.equal(result.error.status, 409);

  assert.equal(result.data, undefined);
});

// ==========================================
// SERIALIZABLE ERROR
// ==========================================

test("ApiClientError is normalized into Redux error data", async () => {
  const scope = createScope();

  const query = createSecureBaseQuery({
    request: async () => {
      throw new ApiClientError(
        "Resume not found.",

        {
          statusCode: 404,

          code: "RESUME_NOT_FOUND",

          requestId: "request-123",
        },
      );
    },

    readSessionScope: () => scope,
  });

  const result = await query(
    {
      url: ENDPOINTS.RESUME_BY_ID("resume-1"),

      scope,
    },

    createQueryAPI(scope),
  );

  assert.equal(result.error.status, 404);

  assert.equal(
    result.error.data.code,

    "RESUME_NOT_FOUND",
  );

  assert.equal(
    result.error.data.requestId,

    "request-123",
  );

  assert.equal(
    result.error instanceof Error,

    false,
  );
});

// ==========================================
// REQUEST CANCELLATION
// ==========================================

test("aborted request is not executed", async () => {
  const scope = createScope();

  const controller = new AbortController();

  controller.abort();

  let calls = 0;

  const query = createSecureBaseQuery({
    request: async () => {
      calls++;

      return {};
    },

    readSessionScope: () => scope,
  });

  const result = await query(
    {
      url: ENDPOINTS.RESUMES,

      scope,
    },

    createQueryAPI(scope, controller),
  );

  assert.equal(
    result.error.status,

    "ABORTED",
  );

  assert.equal(calls, 0);
});
