import { lazy, Suspense } from "react";

import { Routes, Route, Navigate } from "react-router";

import ProtectedRoute from "./ProtectedRoute.jsx";

import Loader from "../components/common/Loader.jsx";

const ATSAnalyzerPage = lazy(() => import("../pages/ATSAnalyzerPage.jsx"));

const LandingPage = lazy(() => import("../pages/LandingPage.jsx"));

const HomePage = lazy(() => import("../pages/HomePage.jsx"));

const BuilderPage = lazy(() => import("../pages/BuilderPage.jsx"));

const TemplatesPage = lazy(() => import("../pages/TemplatesPage.jsx"));

const LoginPage = lazy(() => import("../pages/LoginPage.jsx"));

const RegisterPage = lazy(() => import("../pages/RegisterPage.jsx"));

const ProfilePage = lazy(() => import("../pages/ProfilePage.jsx"));

const NotFoundPage = lazy(() => import("../pages/NotFoundPage.jsx"));

const AppRoutes = () => {
  return (
    <Suspense fallback={<Loader fullScreen />}>
      <Routes>
        {/* Public routes */}

        <Route path="/" element={<LandingPage />} />

        <Route path="/login" element={<LoginPage />} />

        <Route path="/register" element={<RegisterPage />} />

        {/* Protected workspace */}

        <Route element={<ProtectedRoute />}>
          <Route path="/homepage" element={<HomePage />} />

          <Route path="/builderpage" element={<BuilderPage />} />

          <Route path="/templates" element={<TemplatesPage />} />

          <Route
            path="/previewpage"
            element={<Navigate to="/homepage" replace />}
          />

          <Route path="/profile" element={<ProfilePage />} />

          <Route path="/ats" element={<ATSAnalyzerPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
};

export default AppRoutes;
