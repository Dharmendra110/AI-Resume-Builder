import { useState, useRef, useEffect, useCallback } from "react";

import { notifyAIQuotaChanged } from "../services/aiQuotaEvents.js";

import { runAITaskAPI } from "../services/aiTaskService.js";

const INITIAL_STATE = {
  status: "idle",

  result: null,

  meta: null,

  error: "",

  errorCode: "",
};

const useAITask = () => {
  const [state, setState] = useState(INITIAL_STATE);

  const controllerRef = useRef(null);

  const generationRef = useRef(0);

  const lastPayloadRef = useRef(null);

  const run = useCallback(async (payload) => {
    controllerRef.current?.abort();

    const controller = new AbortController();

    controllerRef.current = controller;

    const generation = ++generationRef.current;

    const snapshot = structuredClone(payload);

    lastPayloadRef.current = snapshot;

    setState({
      ...INITIAL_STATE,

      status: "loading",
    });

    try {
      const response = await runAITaskAPI(
        snapshot,

        {
          signal: controller.signal,
        },
      );

      if (generation !== generationRef.current || controller.signal.aborted) {
        return null;
      }

      setState({
        ...INITIAL_STATE,

        status: "success",

        result: response.data,

        meta: response.meta,
      });

      return response;
    } catch (error) {
      if (generation !== generationRef.current) {
        return null;
      }

      if (controller.signal.aborted) {
        setState({
          ...INITIAL_STATE,

          status: "cancelled",
        });

        return null;
      }

      setState({
        ...INITIAL_STATE,

        status: "error",

        error: error.message,

        errorCode: error.code ?? "",
      });

      return null;
    } finally {
      notifyAIQuotaChanged();
      if (generation === generationRef.current) {
        controllerRef.current = null;
      }
    }
  }, []);

  const cancel = useCallback(() => {
    generationRef.current++;

    controllerRef.current?.abort();

    controllerRef.current = null;

    setState({
      ...INITIAL_STATE,

      status: "cancelled",
    });
  }, []);

  const reset = useCallback(() => {
    generationRef.current++;

    controllerRef.current?.abort();

    controllerRef.current = null;

    lastPayloadRef.current = null;

    setState(INITIAL_STATE);
  }, []);

  const retry = useCallback(() => {
    if (!lastPayloadRef.current) {
      return Promise.resolve(null);
    }

    return run(lastPayloadRef.current);
  }, [run]);

  useEffect(() => {
    return () => {
      generationRef.current += 1;

      controllerRef.current?.abort();

      lastPayloadRef.current = null;
    };
  }, []);

  return {
    ...state,

    loading: state.status === "loading",

    run,

    cancel,

    reset,

    retry,
  };
};

export default useAITask;
