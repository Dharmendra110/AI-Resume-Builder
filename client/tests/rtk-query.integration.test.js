import test from "node:test";

import assert from "node:assert/strict";

import { createAppStore, connectSessionScope } from "../src/app/store.js";

import { baseApi } from "../src/services/rtk/baseApi.js";

import { healthApi } from "../src/services/rtk/healthApi.js";

import { resumeProbeApi } from "../src/services/rtk/resumeProbeApi.js";

import {
  setExpectedAccount,
  getSessionScope,
} from "../src/services/authSession.js";

// ==========================================
// TEST HELPERS
// ==========================================

function jsonResponse(data) {
  return new Response(
    JSON.stringify({
      success: true,

      data,
    }),

    {
      status: 200,

      headers: {
        "Content-Type": "application/json",
      },
    },
  );
}

function createTestEnvironment(t) {
  setExpectedAccount(null);

  const store = createAppStore();

  const disconnect = connectSessionScope(store);

  // Existing API client uses
  // window.location.origin for URL validation.

  t.mock.method(globalThis, "fetch", async () => {
    throw new Error("Unexpected network request.");
  });

  const originalWindow = globalThis.window;

  globalThis.window = {
    location: {
      origin: "http://localhost:5173",
    },

    dispatchEvent: () => true,
  };

  t.after(() => {
    disconnect();

    store.dispatch(baseApi.util.resetApiState());

    setExpectedAccount(null);

    if (originalWindow === undefined) {
      delete globalThis.window;
    } else {
      globalThis.window = originalWindow;
    }
  });

  return store;
}

// ==========================================
// HEALTH INTEGRATION
// ==========================================

test("RTK Query loads health through existing API client", async (t) => {
  const store = createTestEnvironment(t);

  globalThis.fetch = async (_url, options) => {
    assert.equal(options.credentials, "include");

    assert.equal(options.cache, "no-store");

    return jsonResponse({
      status: "alive",
    });
  };

  const request = store.dispatch(healthApi.endpoints.getHealth.initiate());

  try {
    const data = await request.unwrap();

    assert.deepEqual(data, {
      status: "alive",
    });

    const cached = healthApi.endpoints.getHealth.select()(store.getState());

    assert.equal(cached.isSuccess, true);
  } finally {
    request.unsubscribe();
  }
});

// ==========================================
// QUERY DEDUPLICATION
// ==========================================

test("matching queries share one network request", async (t) => {
  const store = createTestEnvironment(t);

  let requestCount = 0;

  globalThis.fetch = async () => {
    requestCount++;

    return jsonResponse({
      status: "alive",
    });
  };

  const first = store.dispatch(healthApi.endpoints.getHealth.initiate());

  const second = store.dispatch(healthApi.endpoints.getHealth.initiate());

  try {
    const [firstData, secondData] = await Promise.all([
      first.unwrap(),

      second.unwrap(),
    ]);

    assert.deepEqual(firstData, secondData);

    assert.equal(requestCount, 1);
  } finally {
    first.unsubscribe();

    second.unsubscribe();
  }
});

// ==========================================
// PRIVATE CACHE AND ACCOUNT HEADER
// ==========================================

test("private query uses expected account header", async (t) => {
  const store = createTestEnvironment(t);

  setExpectedAccount("user-a");

  const scope = getSessionScope();

  const args = {
    id: "resume-1",
    scope,
  };

  globalThis.fetch = async (_url, options) => {
    assert.equal(
      options.headers.get("X-Expected-Account"),

      "user-a",
    );

    return jsonResponse({
      id: "resume-1",

      title: "User A resume",
    });
  };

  const request = store.dispatch(
    resumeProbeApi.endpoints.getResumeProbe.initiate(args),
  );

  try {
    const data = await request.unwrap();

    assert.equal(
      data.title,

      "User A resume",
    );

    const cached = resumeProbeApi.endpoints.getResumeProbe.select(args)(
      store.getState(),
    );

    assert.equal(
      cached.data.title,

      "User A resume",
    );
  } finally {
    request.unsubscribe();
  }
});

// ==========================================
// LOGOUT CACHE RESET
// ==========================================

test("logout removes previously cached private data", async (t) => {
  const store = createTestEnvironment(t);

  setExpectedAccount("user-a");

  const args = {
    id: "resume-1",

    scope: getSessionScope(),
  };

  globalThis.fetch = async () =>
    jsonResponse({
      id: "resume-1",

      title: "Private resume",
    });

  const request = store.dispatch(
    resumeProbeApi.endpoints.getResumeProbe.initiate(args),
  );

  try {
    await request.unwrap();

    const before = resumeProbeApi.endpoints.getResumeProbe.select(args)(
      store.getState(),
    );

    assert.ok(before.data);

    setExpectedAccount(null);

    const after = resumeProbeApi.endpoints.getResumeProbe.select(args)(
      store.getState(),
    );

    assert.equal(after.data, undefined);

    assert.equal(after.isUninitialized, true);
  } finally {
    request.unsubscribe();
  }
});

// ==========================================
// ACCOUNT SWITCH ISOLATION
// ==========================================

test("switching accounts does not reuse previous account data", async (t) => {
  const store = createTestEnvironment(t);

  let requestCount = 0;

  globalThis.fetch = async (_url, options) => {
    requestCount++;

    const accountId = options.headers.get("X-Expected-Account");

    return jsonResponse({
      id: "resume-1",

      title: `${accountId} resume`,
    });
  };

  setExpectedAccount("user-a");

  const argsA = {
    id: "resume-1",

    scope: getSessionScope(),
  };

  const requestA = store.dispatch(
    resumeProbeApi.endpoints.getResumeProbe.initiate(argsA),
  );

  let requestB;

  try {
    const dataA = await requestA.unwrap();

    assert.equal(dataA.title, "user-a resume");

    setExpectedAccount("user-b");

    const argsB = {
      id: "resume-1",

      scope: getSessionScope(),
    };

    requestB = store.dispatch(
      resumeProbeApi.endpoints.getResumeProbe.initiate(argsB),
    );

    const dataB = await requestB.unwrap();

    assert.equal(dataB.title, "user-b resume");

    assert.equal(requestCount, 2);

    const oldCache = resumeProbeApi.endpoints.getResumeProbe.select(argsA)(
      store.getState(),
    );

    assert.equal(
      oldCache.data,

      undefined,
    );
  } finally {
    requestA.unsubscribe();

    requestB?.unsubscribe();
  }
});

// ==========================================
// IN-FLIGHT REQUEST ISOLATION
// ==========================================

test("account change cancels pending query and ignores late response", async (t) => {
  const store = createTestEnvironment(t);

  setExpectedAccount("user-a");

  const args = {
    id: "resume-1",

    scope: getSessionScope(),
  };

  let releaseResponse;

  let requestSignal;

  let notifyStarted;

  const started = new Promise((resolve) => {
    notifyStarted = resolve;
  });

  globalThis.fetch = (_url, options) => {
    requestSignal = options.signal;

    notifyStarted();

    // Deliberately ignore cancellation
    // to simulate a late transport response.

    return new Promise((resolve) => {
      releaseResponse = resolve;
    });
  };

  const request = store.dispatch(
    resumeProbeApi.endpoints.getResumeProbe.initiate(args),
  );

  try {
    await started;

    setExpectedAccount("user-b");

    assert.equal(requestSignal.aborted, true);

    releaseResponse(
      jsonResponse({
        id: "resume-1",

        title: "Old private data",
      }),
    );

    await assert.rejects(request.unwrap());

    // Allow the mocked late response
    // to finish processing.

    await new Promise((resolve) => setTimeout(resolve, 0));

    const cached = resumeProbeApi.endpoints.getResumeProbe.select(args)(
      store.getState(),
    );

    assert.equal(cached.data, undefined);
  } finally {
    releaseResponse?.(jsonResponse(null));

    request.unsubscribe();
  }
});
