import {
  useState,
  useLayoutEffect,
  useEffect,
  useRef,
  useCallback,
} from "react";
import { useSelector, useStore } from "react-redux";
import { useEditorScope, useEditorCommands } from "./useEditorState.js";
import useCloudResumeCommands from "./useCloudResumeCommands.js";
import {
  selectResumeAccountId,
  selectResumeEpoch,
  isCurrentResumeScope,
} from "../features/resumes/resumeScope.js";
import {
  selectEditor,
  selectEditorResume,
} from "../features/editor/resumeEditorSelectors.js";
import { getExpectedAccount } from "../services/authSession.js";
import { normalizeResume } from "../utils/normalizeResume.js";
import { createResumeSaveQueue } from "../features/resumes/resumeSaveQueue.js";
import { openResumeRevisionChannel } from "../features/resumes/resumeRevisionChannel.js";

import { measureAsync } from "../performance/performanceMonitor.js";

// Retain useResumeSync's public shape. Read the latest Redux snapshot at
// dispatch time, not the last rendered prop or serialized value per keystroke.
export default function useResumeSync({ initialRemoteResume, delay = 900 }) {
  const store = useStore();
  const { editorId } = useEditorScope();
  const ownerId = useSelector(selectResumeAccountId);
  const epoch = useSelector(selectResumeEpoch);
  const { updateCloudResume } = useCloudResumeCommands();
  const { markSaved } = useEditorCommands();
  const queueRef = useRef(null);
  const [state, setState] = useState(() => ({
    status: "saved",
    error: "",
    revision: initialRemoteResume.revision,
    lastSavedAt: initialRemoteResume.updatedAt ?? null,
    hasUnsavedChanges: false,
  }));

  useLayoutEffect(() => {
    const scope = { accountId: ownerId, epoch };
    const resumeId = initialRemoteResume.id;

    function read() {
      const current = store.getState();
      if (!isCurrentResumeScope(current, scope, getExpectedAccount()))
        return null;
      const entry = selectEditor(current, editorId);
      if (!entry || entry.ownerId !== ownerId || entry.epoch !== epoch)
        return null;
      const resume = selectEditorResume(current, editorId);
      if (resume?.id !== resumeId) return null;
      return { resume, version: entry.editVersion };
    }

    const initial = read();
    if (!initial) return;

    let channel;
    const queue = createResumeSaveQueue({
      initialResume: normalizeResume(initialRemoteResume),
      initialRevision: initialRemoteResume.revision,
      initialUpdatedAt: initialRemoteResume.updatedAt,
      delay,
      read,
      write: (patch, revision, signal) =>
        measureAsync("autosave:request", () =>
          updateCloudResume(resumeId, patch, revision, {
            signal,
            expectedAccountId: ownerId,
          }),
        ),
      acknowledge: ({ resume }) => markSaved(resume),
      onState: setState,
      onRevision: (revision) => channel?.publish(revision),
    });

    channel = openResumeRevisionChannel({
      accountId: ownerId,
      resumeId,
      onRevision: queue.receiveRevision,
      Channel: window.BroadcastChannel,
    });

    queueRef.current = queue;
    const unsubscribe = store.subscribe(queue.observe);
    queue.observe();

    return () => {
      unsubscribe();
      channel.close();
      queue.stop();
      if (queueRef.current === queue) queueRef.current = null;
    };
  }, [
    store,
    editorId,
    ownerId,
    epoch,
    initialRemoteResume,
    delay,
    updateCloudResume,
    markSaved,
  ]);

  const saveNow = useCallback(
    () => queueRef.current?.flush() ?? Promise.resolve(false),
    [],
  );

  useEffect(() => {
    if (!state.hasUnsavedChanges) return;
    function beforeUnload(event) {
      event.preventDefault();
      event.returnValue = "";
    }
    window.addEventListener("beforeunload", beforeUnload);
    return () => window.removeEventListener("beforeunload", beforeUnload);
  }, [state.hasUnsavedChanges]);

  return { ...state, saveNow, retry: saveNow };
}
