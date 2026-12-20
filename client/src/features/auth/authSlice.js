import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  user: null,
  status: "loading",
  error: "",
  generation: 0,
};

const authSlice = createSlice({
  name: "auth",

  initialState,

  reducers: {
    sessionChecking(state) {
      state.user = null;
      state.status = "loading";
      state.error = "";
      state.generation += 1;
    },

    sessionAuthenticated(state, action) {
      state.user = action.payload;
      state.status = "authenticated";
      state.error = "";
    },

    sessionGuest(state) {
      state.user = null;
      state.status = "guest";
      state.error = "";
      state.generation += 1;
    },

    sessionError(state, action) {
      state.user = null;
      state.status = "error";
      state.error = action.payload;
      state.generation += 1;
    },

    profileUpdated(state, action) {
      const { user, generation } = action.payload;

      if (
        state.status === "authenticated" &&
        state.user?.id === user.id &&
        state.generation === generation
      ) {
        state.user = user;
      }
    },
  },
});

export const {
  sessionChecking,
  sessionAuthenticated,
  sessionGuest,
  sessionError,
  profileUpdated,
} = authSlice.actions;

export default authSlice.reducer;
