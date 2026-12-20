import { Navigate } from "react-router";

import { useSelector } from "react-redux";

import AuthForm from "../components/auth/AuthForm.jsx";

import { selectIsAuthenticated } from "../features/auth/authSelectors.js";

const LoginPage = () => {
  const isAuthenticated = useSelector(selectIsAuthenticated);

  if (isAuthenticated) {
    return <Navigate to="/homepage" replace />;
  }

  return <AuthForm mode="login" />;
};

export default LoginPage;
