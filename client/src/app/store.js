import { configureStore } from "@reduxjs/toolkit";

import rootReducer from "./rootReducer.js";

import { createAppListenerMiddleware } from "./listenerMiddleware.js";

import { baseApi } from "../services/rtk/baseApi.js";

import {
  getSessionScope,
  subscribeToAccountScope,
} from "../services/authSession.js";

import { sessionScopeChanged } from "../features/session/sessionScopeSlice.js";

// ==========================================
// REDUX DEVTOOLS CONFIGURATION
// ==========================================

const devToolsEnabled =
  import.meta.env?.DEV === true &&
  import.meta.env?.VITE_REDUX_DEVTOOLS === "true";

const devToolsOptions = {
  name: "AI Resume Builder",

  maxAge: 50,

  trace: false,

  // Avoid displaying private resume
  // content in DevTools snapshots.

  stateSanitizer: (state) => ({
    sessionScope: {
      authenticated: Boolean(state.sessionScope.accountId),

      epoch: state.sessionScope.epoch,
    },

    api: {
      queryCount: Object.keys(state.api.queries).length,

      mutationCount: Object.keys(state.api.mutations).length,
    },
  }),

  // Avoid displaying action payloads,
  // account IDs and private query arguments.

  actionSanitizer: (action) => ({
    type: action.type,
  }),
};

// ==========================================
// CREATE STORE
// ==========================================

export function createAppStore() {
  const listenerMiddleware = createAppListenerMiddleware();

  return configureStore({
    reducer: rootReducer,

    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware()
        .prepend(listenerMiddleware.middleware)
        .concat(baseApi.middleware),

    devTools: devToolsEnabled ? devToolsOptions : false,
  });
}

// ==========================================
// CONNECT EXISTING AUTH SESSION TO REDUX
// ==========================================

export function connectSessionScope(store) {
  function syncScope(scope) {
    const current = store.getState().sessionScope;

    if (
      current.accountId === scope.accountId &&
      current.epoch === scope.epoch
    ) {
      return;
    }

    store.dispatch(sessionScopeChanged(scope));
  }

  const unsubscribe = subscribeToAccountScope(syncScope);

  // Synchronize existing account state
  // immediately after connecting.

  syncScope(getSessionScope());

  return unsubscribe;
}

// ==========================================
// APPLICATION STORE SINGLETON
// ==========================================

const store = createAppStore();

const disconnectSessionScope = connectSessionScope(store);

// Clean up the external subscription
// during Vite hot module replacement.

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    disconnectSessionScope();
  });
}

export default store;
