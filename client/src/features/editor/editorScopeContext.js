import { createContext } from "react";

// Context holds only an editor identity and stable persistence mode.
export const EditorScopeContext = createContext(null);

export const CLOUD_SAVE_STATE = Object.freeze({
  saveStatus: "idle",
  lastSavedAt: null,
  saveNow: () => false,
});

export const EditorLocalSaveContext = createContext(CLOUD_SAVE_STATE);
