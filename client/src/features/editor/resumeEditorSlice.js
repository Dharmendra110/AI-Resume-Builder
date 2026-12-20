import { createSlice } from "@reduxjs/toolkit";
import { FORM_LIMITS } from "../../constants/formOptions.js";
import {
  splitResume, isDynamicSection, sameValue, editorAdapter,
} from "./editorModel.js";

const initialState = { editors: {} };

function getEntry(state, action) {
  return state.editors[action.payload.editorId];
}

function touch(entry) {
  entry.editVersion += 1;
}

// Reconcile only the records that changed; keep untouched item references,
// ordering and other normalized sections stable.
function reconcileSection(section, items) {
  const ids = items.map((item) => item.id);
  if (!sameValue(section.ids, ids)) section.ids = ids;

  for (const id of Object.keys(section.entities)) {
    if (!ids.includes(id)) delete section.entities[id];
  }
  for (const item of items) {
    if (!sameValue(section.entities[item.id], item)) {
      section.entities[item.id] = item;
    }
  }
}

function clearCloudEditors(state) {
  for (const [id, entry] of Object.entries(state.editors)) {
    if (entry.persistence === "cloud") delete state.editors[id];
  }
}

const slice = createSlice({
  name: "resumeEditor",
  initialState,
  reducers: {
    editorOpened(state, { payload }) {
      const { editorId, resume, persistence, ownerId, epoch } = payload;
      if (state.editors[editorId]) return;
      state.editors[editorId] = {
        ...splitResume(resume),
        persistence,
        ownerId,
        epoch,
        editVersion: 0,
        savedVersion: 0,
      };
    },
    editorClosed(state, { payload: editorId }) {
      delete state.editors[editorId];
    },
    editorPatched(state, action) {
      const entry = getEntry(state, action);
      if (!entry) return;
      const { changes } = action.payload;
      // A cloud editor never changes its target resume identity.
      if (
        entry.persistence === "cloud" &&
        changes.id !== undefined &&
        changes.id !== entry.fields.id
      ) return;

      let changed = false;
      for (const [key, value] of Object.entries(changes)) {
        if (isDynamicSection(key)) {
          if (!Array.isArray(value)) continue;
          const section = entry.sections[key];
          const previous = section.ids.map((id) => section.entities[id]);
          if (sameValue(previous, value)) continue;
          reconcileSection(section, value);
          changed = true;
        } else if (Object.hasOwn(entry.fields, key) && !sameValue(entry.fields[key], value)) {
          entry.fields[key] = value;
          changed = true;
        }
      }
      if (changed) touch(entry);
    },
    itemAdded(state, action) {
      const entry = getEntry(state, action);
      const { section, item } = action.payload;
      if (!entry || !isDynamicSection(section)) return;
      const data = entry.sections[section];
      if (data.ids.length >= FORM_LIMITS[section] || Object.hasOwn(data.entities, item.id)) return;
      editorAdapter.addOne(data, item);
      touch(entry);
    },
    itemUpdated(state, action) {
      const entry = getEntry(state, action);
      const { section, id, updates } = action.payload;
      if (!entry || !isDynamicSection(section)) return;
      const data = entry.sections[section];
      const item = data.entities[id];
      if (!item) return;
      const changes = Object.fromEntries(
        Object.entries(updates).filter(([key, value]) =>
          key !== "id" && Object.hasOwn(item, key) && !sameValue(item[key], value),
        ),
      );
      if (!Object.keys(changes).length) return;
      editorAdapter.updateOne(data, { id, changes });
      touch(entry);
    },
    itemRemoved(state, action) {
      const entry = getEntry(state, action);
      const { section, id } = action.payload;
      if (!entry || !isDynamicSection(section)) return;
      const data = entry.sections[section];
      if (!Object.hasOwn(data.entities, id)) return;
      editorAdapter.removeOne(data, id);
      touch(entry);
    },
    itemsReordered(state, action) {
      const entry = getEntry(state, action);
      const { section, fromIndex, toIndex } = action.payload;
      if (!entry || !isDynamicSection(section)) return;
      const ids = entry.sections[section].ids;
      if (
        !Number.isInteger(fromIndex) || !Number.isInteger(toIndex) ||
        fromIndex < 0 || toIndex < 0 || fromIndex >= ids.length ||
        toIndex >= ids.length || fromIndex === toIndex
      ) return;
      const [id] = ids.splice(fromIndex, 1);
      ids.splice(toIndex, 0, id);
      touch(entry);
    },
    editorSaved(state, action) {
      const entry = getEntry(state, action);
      const { version } = action.payload;
      // Only a known snapshot that was actually saved may be acknowledged.
      if (
        entry && Number.isSafeInteger(version) &&
        version >= entry.savedVersion && version <= entry.editVersion
      ) {
        entry.savedVersion = version;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase("auth/sessionChecking", clearCloudEditors)
      .addCase("auth/sessionGuest", clearCloudEditors)
      .addCase("auth/sessionError", clearCloudEditors)
      .addCase("auth/sessionAuthenticated", (state, action) => {
        for (const [id, entry] of Object.entries(state.editors)) {
          if (entry.persistence === "cloud" && entry.ownerId !== action.payload?.id) {
            delete state.editors[id];
          }
        }
      });
  },
});

export const {
  editorOpened, editorClosed, editorPatched,
  itemAdded, itemUpdated, itemRemoved, itemsReordered, editorSaved,
} = slice.actions;

export default slice.reducer;
