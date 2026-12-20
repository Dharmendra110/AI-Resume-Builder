import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  accountId: null,

  epoch: 0,
};

const sessionScopeSlice = createSlice({
  name: "sessionScope",

  initialState,

  reducers: {
    sessionScopeChanged(state, action) {
      const {
        accountId,
        epoch,
      } = action.payload;

      state.accountId = accountId;

      state.epoch = epoch;
    },
  },
});

export const {
  sessionScopeChanged,
} = sessionScopeSlice.actions;

export default sessionScopeSlice.reducer;