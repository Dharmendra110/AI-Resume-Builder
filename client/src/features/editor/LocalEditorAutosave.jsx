import { useEffect, useMemo } from "react";
import useAutoSave from "../../hooks/useAutoSave.js";
import { useEditorResume, useEditorCommands } from "../../hooks/useEditorState.js";
import { EditorLocalSaveContext } from "./editorScopeContext.js";

export default function LocalEditorAutosave({ children, initialUpdatedAt }) {
  const resume = useEditorResume();
  const { markSaved } = useEditorCommands();
  const { saveStatus, lastSavedAt, saveNow } = useAutoSave(
    resume, initialUpdatedAt, 700, true,
  );

  useEffect(() => {
    if (saveStatus === "saved") markSaved(resume);
  }, [saveStatus, resume, markSaved]);

  const value = useMemo(() => ({ saveStatus, lastSavedAt, saveNow }), [
    saveStatus, lastSavedAt, saveNow,
  ]);

  return (
    <EditorLocalSaveContext.Provider value={value}>
      {children}
    </EditorLocalSaveContext.Provider>
  );
}
