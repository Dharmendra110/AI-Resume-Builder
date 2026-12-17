import { Navigate } from "react-router";

import AuthForm
  from "../components/auth/AuthForm.jsx";

import useAuth from "../hooks/useAuth.js";

const RegisterPage = () => {
  const { isAuthenticated } =
    useAuth();

  if (isAuthenticated) {
    return (
      <Navigate
        to="/homepage"
        replace
      />
    );
  }

  return (
    <AuthForm mode="register" />
  );
};

export default RegisterPage;