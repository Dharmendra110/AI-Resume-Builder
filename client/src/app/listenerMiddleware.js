import {
  createListenerMiddleware,
} from "@reduxjs/toolkit";

import {
  sessionScopeChanged,
} from "../features/session/sessionScopeSlice.js";

import {
  baseApi,
} from "../services/rtk/baseApi.js";

// ==========================================
// CREATE APPLICATION LISTENERS
// ==========================================

export function createAppListenerMiddleware() {
  const listenerMiddleware =
    createListenerMiddleware();

  listenerMiddleware.startListening({
    predicate: (
      action,
      currentState,
      previousState,
    ) => {
      if (
        !sessionScopeChanged.match(action)
      ) {
        return false;
      }

      const current =
        currentState.sessionScope;

      const previous =
        previousState.sessionScope;

      return (
        current.accountId !==
          previous.accountId ||

        current.epoch !==
          previous.epoch
      );
    },

    effect: (_action, listenerApi) => {
      // ==================================
      // ABORT RUNNING QUERIES
      // ==================================

      const runningQueries =
        listenerApi.dispatch(
          baseApi.util
            .getRunningQueriesThunk(),
        );

      for (const query of runningQueries) {
        query.abort();
      }

      // ==================================
      // ABORT RUNNING MUTATIONS
      // ==================================

      const runningMutations =
        listenerApi.dispatch(
          baseApi.util
            .getRunningMutationsThunk(),
        );

      for (const mutation of runningMutations) {
        mutation.abort();
      }

      // ==================================
      // REMOVE PREVIOUS ACCOUNT CACHE
      // ==================================

      listenerApi.dispatch(
        baseApi.util.resetApiState(),
      );
    },
  });

  return listenerMiddleware;
}