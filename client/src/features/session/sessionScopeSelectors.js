export const selectSessionScope = (state) => state.sessionScope;

export const selectAccountId = (state) => state.sessionScope.accountId;

export const selectSessionEpoch = (state) => state.sessionScope.epoch;

export const selectHasAccount = (state) =>
  Boolean(state.sessionScope.accountId);
