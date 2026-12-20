import test from "node:test";

import assert from "node:assert/strict";

import { createAppStore, connectSessionScope } from "../src/app/store.js";

import { sessionScopeChanged } from "../src/features/session/sessionScopeSlice.js";

import {
  selectAccountId,
  selectSessionEpoch,
  selectHasAccount,
} from "../src/features/session/sessionScopeSelectors.js";

import {
  setExpectedAccount,
  getExpectedAccount,
  getSessionScope,
  subscribeToAccountScope,
} from "../src/services/authSession.js";

// ==========================================
// STORE INITIALIZATION
// ==========================================

test("Redux store contains required reducers", () => {
  const store = createAppStore();

  const state = store.getState();

  assert.ok(state.sessionScope);

  assert.ok(state.api);

  assert.equal(state.sessionScope.accountId, null);

  assert.equal(state.sessionScope.epoch, 0);
});

// ==========================================
// SESSION SCOPE REDUCER
// ==========================================

test("session scope can be updated", () => {
  const store = createAppStore();

  store.dispatch(
    sessionScopeChanged({
      accountId: "user-a",
      epoch: 1,
    }),
  );

  const scope = store.getState().sessionScope;

  assert.deepEqual(scope, {
    accountId: "user-a",

    epoch: 1,
  });
});

// ==========================================
// SELECTORS
// ==========================================

test("session selectors return expected values", () => {
  const store = createAppStore();

  store.dispatch(
    sessionScopeChanged({
      accountId: "user-a",
      epoch: 2,
    }),
  );

  const state = store.getState();

  assert.equal(selectAccountId(state), "user-a");

  assert.equal(selectSessionEpoch(state), 2);

  assert.equal(selectHasAccount(state), true);
});

// ==========================================
// INDEPENDENT STORES
// ==========================================

test("store instances do not share Redux state", () => {
  const storeA = createAppStore();

  const storeB = createAppStore();

  storeA.dispatch(
    sessionScopeChanged({
      accountId: "user-a",
      epoch: 1,
    }),
  );

  assert.equal(
    storeB.getState().sessionScope.accountId,

    null,
  );
});

// ==========================================
// EXISTING AUTH SESSION BRIDGE
// ==========================================

test("auth session changes synchronize with Redux", () => {
  setExpectedAccount(null);

  const store = createAppStore();

  const disconnect = connectSessionScope(store);

  try {
    setExpectedAccount("user-a");

    assert.equal(
      store.getState().sessionScope.accountId,

      "user-a",
    );

    assert.equal(
      getExpectedAccount(),

      "user-a",
    );

    assert.deepEqual(
      store.getState().sessionScope,

      getSessionScope(),
    );

    setExpectedAccount(null);

    assert.equal(
      store.getState().sessionScope.accountId,

      null,
    );
  } finally {
    disconnect();

    setExpectedAccount(null);
  }
});

// ==========================================
// SESSION EPOCH
// ==========================================

test("relogin to same account changes session epoch", () => {
  setExpectedAccount(null);

  try {
    setExpectedAccount("user-a");

    const firstEpoch = getSessionScope().epoch;

    setExpectedAccount(null);

    setExpectedAccount("user-a");

    const secondEpoch = getSessionScope().epoch;

    assert.ok(secondEpoch > firstEpoch);
  } finally {
    setExpectedAccount(null);
  }
});

// ==========================================
// NO-OP ACCOUNT UPDATE
// ==========================================

test("setting the same account does not notify listeners", () => {
  setExpectedAccount("user-a");

  let notifications = 0;

  const unsubscribe = subscribeToAccountScope(() => {
    notifications++;
  });

  try {
    const previousEpoch = getSessionScope().epoch;

    setExpectedAccount("user-a");

    assert.equal(notifications, 0);

    assert.equal(
      getSessionScope().epoch,

      previousEpoch,
    );
  } finally {
    unsubscribe();

    setExpectedAccount(null);
  }
});
