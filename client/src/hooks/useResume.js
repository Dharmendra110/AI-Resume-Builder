import { useContext, useMemo } from "react";
import { toLegacyResume } from "../utils/legacyResume.js";
import { EditorLocalSaveContext } from "../features/editor/editorScopeContext.js";
import {
  useEditorResume, useEditorScope, useEditorCommands,
} from "./useEditorState.js";

// Compatibility hook. New forms should subscribe to narrow editor selectors.
export default function useResume() {
  const resume = useEditorResume();
  const { persistence } = useEditorScope();
  const commands = useEditorCommands();
  const save = useContext(EditorLocalSaveContext);

  const resumeData = useMemo(() => resume ? toLegacyResume(resume) : null, [resume]);

  return useMemo(() => ({
    ...commands,
    ...save,
    persistence,
    isCloud: persistence === "cloud",
    resume,
    resumeData,
    resumeType: resume?.resumeType,
    template: resume?.template,
    customization: resume?.customization,
  }), [commands, save, persistence, resume, resumeData]);
}
