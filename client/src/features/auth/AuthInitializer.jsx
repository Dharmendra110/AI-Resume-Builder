import { useEffect } from "react";

import { useDispatch } from "react-redux";

import { subscribeToAuthChanges } from "../../services/authSession.js";

import {
  verifySession,
  cancelSessionCheck,
  handleSessionExpired,
} from "./authActions.js";

export default function AuthInitializer() {
  const dispatch = useDispatch();

  useEffect(() => {
    const reverify = () => {
      void dispatch(verifySession());
    };

    const expired = () => {
      void dispatch(handleSessionExpired());
    };

    const unsubscribe = subscribeToAuthChanges(reverify);

    window.addEventListener("auth:changed", reverify);

    window.addEventListener("auth:expired", expired);

    reverify();

    return () => {
      unsubscribe();

      window.removeEventListener("auth:changed", reverify);

      window.removeEventListener("auth:expired", expired);

      dispatch(cancelSessionCheck());
    };
  }, [dispatch]);

  return null;
}
