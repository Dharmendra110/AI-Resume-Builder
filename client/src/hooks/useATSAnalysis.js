import { useState, useEffect, useRef, useCallback } from "react";

import {
  analyzeATSAPI,
  getATSHistoryAPI,
  getATSAnalysisAPI,
  deleteATSAnalysisAPI,
} from "../services/atsService.js";

const useATSAnalysis = (resumeId) => {
  const [analysis, setAnalysis] = useState(null);

  const [meta, setMeta] = useState(null);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const [history, setHistory] = useState([]);

  const [historyMeta, setHistoryMeta] = useState(null);

  const [historyLoading, setHistoryLoading] = useState(true);

  const [historyError, setHistoryError] = useState("");

  const [page, setPage] = useState(1);

  const [reloadKey, setReloadKey] = useState(0);

  const operationRef = useRef(null);

  const cancel = useCallback(() => {
    operationRef.current?.abort();

    operationRef.current = null;

    setLoading(false);
  }, []);

  useEffect(() => {
    return () => {
      operationRef.current?.abort();

      operationRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!resumeId) return;

    const controller = new AbortController();

    let active = true;

    async function loadHistory() {
      setHistoryLoading(true);
      setHistoryError("");

      try {
        const result = await getATSHistoryAPI(
          {
            resumeId,
            page,
            limit: 10,
          },

          {
            signal: controller.signal,
          },
        );

        if (!active) return;

        setHistory(result.analyses);
        setHistoryMeta(result.meta);
      } catch (err) {
        if (active) {
          setHistoryError(err.message);
        }
      } finally {
        if (active) {
          setHistoryLoading(false);
        }
      }
    }

    loadHistory();

    return () => {
      active = false;
      controller.abort();
    };
  }, [resumeId, page, reloadKey]);

  const reloadHistory = useCallback(() => {
    setReloadKey((value) => value + 1);
  }, []);

  const runOperation = useCallback(async (task) => {
    operationRef.current?.abort();

    const controller = new AbortController();

    operationRef.current = controller;

    setLoading(true);
    setError("");

    try {
      const result = await task(controller.signal);

      if (operationRef.current !== controller || controller.signal.aborted) {
        return null;
      }

      return result;
    } catch (err) {
      if (operationRef.current === controller && !controller.signal.aborted) {
        setError(err.message);
      }

      return null;
    } finally {
      if (operationRef.current === controller) {
        operationRef.current = null;

        setLoading(false);
      }
    }
  }, []);

  async function analyze(payload) {
    const result = await runOperation(async (signal) => {
      const response = await analyzeATSAPI(
        {
          ...payload,
          resumeId,
        },
        { signal },
      );

      signal.throwIfAborted();

      setAnalysis(response.analysis);
      setMeta(response.meta);

      setPage(1);
      reloadHistory();

      return response.analysis;
    });

    return result;
  }

  async function openAnalysis(id) {
    return runOperation(async (signal) => {
      const result = await getATSAnalysisAPI(id, { signal });

      signal.throwIfAborted();

      if (result.resumeClientId !== resumeId) {
        throw new Error("Analysis belongs to another resume.");
      }

      setAnalysis(result);
      setMeta(null);

      return result;
    });
  }

  async function removeAnalysis(id) {
    try {
      await deleteATSAnalysisAPI(id);

      setAnalysis((previous) => (previous?.id === id ? null : previous));

      if (history.length === 1 && page > 1) {
        setPage((value) => value - 1);
      }

      reloadHistory();
    } catch (err) {
      setError(err.message);
    }
  }

  return {
    analysis,
    meta,
    loading,
    error,

    history,
    historyMeta,
    historyLoading,
    historyError,

    page,
    setPage,

    analyze,
    cancel,
    openAnalysis,
    removeAnalysis,
    reloadHistory,
  };
};

export default useATSAnalysis;
