const AUTH_LOCK = "resume-app:auth";

const AUTH_EVENT_KEY = "resume-app:auth-event";

let localQueue = Promise.resolve();

export function withAuthLock(task) {
  if (globalThis.navigator?.locks?.request) {
    return navigator.locks.request(AUTH_LOCK, { mode: "exclusive" }, task);
  }

  // Fallback: serializes operations within
  // this tab only.

  const pending = localQueue.then(task, task);

  localQueue = pending.catch(() => {});

  return pending;
}

export function publishAuthChange(type) {
  const event = {
    type,

    id: crypto.randomUUID(),

    createdAt: Date.now(),
  };

  try {
    localStorage.setItem(AUTH_EVENT_KEY, JSON.stringify(event));
  } catch {
    // Authentication must still work
    // when browser storage is unavailable.
  }
}

export function subscribeToAuthChanges(listener) {
  function handleStorage(event) {
    if (event.key !== AUTH_EVENT_KEY || !event.newValue) {
      return;
    }

    try {
      const data = JSON.parse(event.newValue);

      if (["login", "register", "logout", "expired"].includes(data.type)) {
        listener(data);
      }
    } catch {
      // Ignore malformed storage events.
    }
  }

  window.addEventListener("storage", handleStorage);

  return () => {
    window.removeEventListener("storage", handleStorage);
  };
}

// ==========================================
// ACCOUNT SESSION SCOPE
// ==========================================

let expectedAccountId = null;

let sessionEpoch = 0;

const accountListeners = new Set();

// ==========================================
// GET CURRENT SESSION SCOPE
// ==========================================

export function getSessionScope() {
  return {
    accountId: expectedAccountId,
    epoch: sessionEpoch,
  };
}

// ==========================================
// UPDATE EXPECTED ACCOUNT
// ==========================================

export function setExpectedAccount(id) {
  const nextAccountId = id || null;

  if (expectedAccountId === nextAccountId) {
    return;
  }

  expectedAccountId = nextAccountId;

  sessionEpoch += 1;

  const scope = getSessionScope();

  for (const listener of [...accountListeners]) {
    listener(scope);
  }
}

// ==========================================
// EXISTING ACCOUNT GETTER
// ==========================================

export function getExpectedAccount() {
  return expectedAccountId;
}

// ==========================================
// ACCOUNT CHANGE SUBSCRIPTION
// ==========================================

export function subscribeToAccountScope(listener) {
  accountListeners.add(listener);

  return () => {
    accountListeners.delete(listener);
  };
}
