import { useLayoutEffect, useState } from "react";
import { useSelector, useStore } from "react-redux";
import { createDefaultResume } from "../../constants/defaultResume.js";
import { normalizeResume } from "../../utils/normalizeResume.js";
import { loadResumeDraft } from "../../utils/recentResume.js";
import { getExpectedAccount } from "../../services/authSession.js";
import {
  selectResumeAccountId, selectResumeEpoch, isCurrentResumeScope,
} from "../resumes/resumeScope.js";
import { editorOpened, editorClosed } from "./resumeEditorSlice.js";
import { selectEditor } from "./resumeEditorSelectors.js";
import { EditorScopeContext } from "./editorScopeContext.js";
import LocalEditorAutosave from "./LocalEditorAutosave.jsx";

// Initialize before child hooks run. One provider = one isolated editor.
// AccountResumeProvider now only keys the route tree, not an outer draft.
export default function ResumeEditorProvider({
  children, initialResume = null, persistence = "local",
}) {
  const store = useStore();
  const accountId = useSelector(selectResumeAccountId);
  const epoch = useSelector(selectResumeEpoch);

  const [initial] = useState(() => {
    const draft = persistence === "cloud" ? {
      resume: initialResume ? normalizeResume(initialResume) : createDefaultResume(),
      updatedAt: initialResume?.updatedAt ?? null,
    } : loadResumeDraft();

    return {
      scope: { editorId: crypto.randomUUID(), persistence },
      draft,
      ownerId: persistence === "cloud" ? accountId : null,
      epoch: persistence === "cloud" ? epoch : null,
    };
  });

  const { scope } = initial;
  const isCloud = scope.persistence === "cloud";
  const ready = useSelector((state) => Boolean(selectEditor(state, scope.editorId)));

  useLayoutEffect(() => {
    if (isCloud && !isCurrentResumeScope(store.getState(), {
      accountId: initial.ownerId, epoch: initial.epoch,
    }, getExpectedAccount())) return;

    store.dispatch(editorOpened({
      editorId: scope.editorId,
      persistence: scope.persistence,
      resume: initial.draft.resume,
      ownerId: initial.ownerId,
      epoch: initial.epoch,
    }));

    return () => {
      store.dispatch(editorClosed(scope.editorId));
    };
  }, [store, initial, scope, isCloud]);

  if (isCloud && (
    !accountId || accountId !== initial.ownerId || epoch !== initial.epoch
  )) return null;

  if (!ready) return null;

  return (
    <EditorScopeContext.Provider value={scope}>
      {isCloud ? children : (
        <LocalEditorAutosave initialUpdatedAt={initial.draft.updatedAt}>
          {children}
        </LocalEditorAutosave>
      )}
    </EditorScopeContext.Provider>
  );
}
