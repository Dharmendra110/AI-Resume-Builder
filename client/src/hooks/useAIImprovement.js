import { sameValue } from "../features/editor/editorModel.js";
import { getExpectedAccount } from "../services/authSession.js";
import { useState, useRef, useEffect, useCallback } from "react";

import { improveResumeTextDetailed } from "../services/aiImprovementService.js";

const INITIAL_STATE = {
  status: "idle",
  originalText: "",
  improvedText: "",
  meta: null,
  error: "",
  errorCode: "",
};

const useAIImprovement = () => {
  const [state, setState] = useState(INITIAL_STATE);

  const controllerRef = useRef(null);

  const requestIdRef = useRef(0);

  const lastPayloadRef = useRef(null);
  const lastAccountRef = useRef(null);

  const generate = useCallback(async (payload) => {
    const expectedAccountId = getExpectedAccount();

    // A rapid duplicate click must not spend another AI quota reservation.
    if (
      controllerRef.current &&
      !controllerRef.current.signal.aborted &&
      lastAccountRef.current === expectedAccountId &&
      sameValue(lastPayloadRef.current, payload)
    ) {
      return null;
    }

    // Invalidate any previous request first.
    controllerRef.current?.abort();

    controllerRef.current = null;

    lastPayloadRef.current = null;

    const requestId = ++requestIdRef.current;

    // Validate new input.
    if (typeof payload?.text !== "string" || payload.text.trim().length < 10) {
      setState({
        ...INITIAL_STATE,

        status: "error",

        error: "Enter at least 10 characters before using AI.",
      });

      return null;
    }

    const controller = new AbortController();

    controllerRef.current = controller;

    lastPayloadRef.current = structuredClone(payload);
    lastAccountRef.current = expectedAccountId;

    setState({
      ...INITIAL_STATE,

      status: "loading",

      originalText: payload.text,
    });

    try {
      const result = await improveResumeTextDetailed(
        payload,

        {
          signal: controller.signal,
          expectedAccountId,
        },
      );

      if (requestId !== requestIdRef.current || controller.signal.aborted || getExpectedAccount() !== expectedAccountId) {
        return null;
      }

      setState({
        ...INITIAL_STATE,

        status: "success",

        originalText: payload.text,

        improvedText: result.text,

        meta: result.meta,
      });

      return result;
    } catch (error) {
      if (requestId !== requestIdRef.current || getExpectedAccount() !== expectedAccountId) {
        return null;
      }

      if (controller.signal.aborted || error.name === "AbortError") {
        setState((previous) => ({
          ...previous,

          status: "cancelled",
        }));

        return null;
      }

      setState((previous) => ({
        ...previous,

        status: "error",

        error: error.message,

        errorCode: error.code ?? "",
      }));

      return null;
    } finally {
      if (requestId === requestIdRef.current) {
        controllerRef.current = null;
      }
    }
  }, []);

  const cancel = useCallback(() => {
    requestIdRef.current++;

    controllerRef.current?.abort();

    controllerRef.current = null;

    setState((previous) => ({
      ...previous,

      status: "cancelled",
    }));
  }, []);

  const reset = useCallback(() => {
    requestIdRef.current++;

    controllerRef.current?.abort();

    controllerRef.current = null;

    lastPayloadRef.current = null;

    setState(INITIAL_STATE);
  }, []);

  const retry = useCallback(() => {
    if (!lastPayloadRef.current || lastAccountRef.current !== getExpectedAccount()) {
      return Promise.resolve(null);
    }

    return generate(lastPayloadRef.current);
  }, [generate]);

  useEffect(() => {
    return () => {
      requestIdRef.current += 1;

      controllerRef.current?.abort();
    };
  }, []);

  return {
    ...state,

    loading: state.status === "loading",

    generate,
    cancel,
    retry,
    reset,
  };
};

export default useAIImprovement;
