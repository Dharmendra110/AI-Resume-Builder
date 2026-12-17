import { useEffect, useState } from "react";

import { useLocation } from "react-router";

import Sidebar from "../dashboard/Sidebar.jsx";

import DashboardHeader from "../dashboard/DashboardHeader.jsx";

const DashboardLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const { hash } = useLocation();

  useEffect(() => {
    const allowedSections = [
      "#my-resumes",
      "#create-resume",
    ];

    if (allowedSections.includes(hash)) {
      document
        .getElementById(hash.slice(1))
        ?.scrollIntoView({
          block: "start",
        });
    }
  }, [hash]);

  useEffect(() => {
    if (!sidebarOpen) return;

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setSidebarOpen(false);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, [sidebarOpen]);

  return (
    <div className="min-h-dvh min-w-0 bg-slate-50 lg:flex">

      {/* Mobile Backdrop */}

      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
        />
      )}

      {/* Sidebar */}

      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main Workspace */}

      <div className="flex min-h-dvh min-w-0 flex-1 flex-col">

        <DashboardHeader
          menuOpen={sidebarOpen}
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="mx-auto w-full min-w-0 max-w-screen-2xl flex-1 space-y-6 px-3 py-5 sm:px-6 sm:py-7 lg:px-8">
          {children}
        </main>

      </div>

    </div>
  );
};

export default DashboardLayout;