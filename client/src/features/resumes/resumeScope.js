export function selectResumeAccountId(state) {
  const userId = state.auth?.user?.id;

  const scope = state.sessionScope;

  return state.auth?.status === "authenticated" &&
    userId &&
    userId === scope?.accountId
    ? userId
    : null;
}

export const selectResumeEpoch = (state) => state.sessionScope?.epoch;

export function readResumeScope(state) {
  const accountId = selectResumeAccountId(state);

  const epoch = selectResumeEpoch(state);

  if (!accountId || !Number.isSafeInteger(epoch)) {
    return null;
  }

  return {
    accountId,
    epoch,
  };
}

export function isCurrentResumeScope(state, scope, expectedAccount) {
  const current = readResumeScope(state);

  return Boolean(
    current &&
    scope &&
    current.accountId === scope.accountId &&
    current.epoch === scope.epoch &&
    expectedAccount === scope.accountId,
  );
}

export function resumeScopeError() {
  return Object.assign(
    new Error("Your account has changed. Verify your session again."),
    {
      code: "ACCOUNT_CHANGED",
      statusCode: 409,
    },
  );
}

export function sameResumeScope(left, right) {
  return Boolean(
    left &&
    right &&
    left.accountId === right.accountId &&
    left.epoch === right.epoch,
  );
}
