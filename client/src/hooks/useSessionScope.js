import useAppSelector from "./useAppSelector.js";

import { selectSessionScope } from "../features/session/sessionScopeSelectors.js";

export default function useSessionScope() {
  return useAppSelector(selectSessionScope);
}
