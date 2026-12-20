import { useCallback, useLayoutEffect, useRef } from "react";

// Event handlers only: stable identity, latest committed handler.
// Never invoke during render or use to conceal effect dependencies.
export default function useCommittedCallback(handler) {
  const ref = useRef(handler);
  useLayoutEffect(() => {
    ref.current = handler;
  }, [handler]);
  return useCallback((...args) => ref.current(...args), []);
}
