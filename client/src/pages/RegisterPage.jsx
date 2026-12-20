import { Navigate } from "react-router";

import { useSelector } from "react-redux";

import AuthForm from "../components/auth/AuthForm.jsx";

import { selectIsAuthenticated } from "../features/auth/authSelectors.js";

const RegisterPage = () => {
  const isAuthenticated = useSelector(selectIsAuthenticated);

  if (isAuthenticated) {
    return <Navigate to="/homepage" replace />;
  }

  return <AuthForm mode="register" />;
};

export default RegisterPage;
