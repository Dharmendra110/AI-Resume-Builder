import { combineReducers } from "@reduxjs/toolkit";

import sessionScopeReducer from "../features/session/sessionScopeSlice.js";

import { baseApi } from "../services/rtk/baseApi.js";

import authReducer from "../features/auth/authSlice.js";

import resumeEditorReducer from "../features/editor/resumeEditorSlice.js";

// ==========================================
// ROOT REDUCER
// ==========================================

const rootReducer = combineReducers({
  auth: authReducer,
  sessionScope: sessionScopeReducer,
  resumeEditor: resumeEditorReducer,

  [baseApi.reducerPath]: baseApi.reducer,
});

export default rootReducer;
