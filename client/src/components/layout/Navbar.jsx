import { useEffect, useId, useState } from "react";

import { Link } from "react-router";

import {
  ArrowRight,
  Menu,
  X,
} from "lucide-react";

import Logo from "./Logo.jsx";
import Container from "./Container.jsx";

import useAuth from "../../hooks/useAuth.js";

import { NAV_LINKS } from "../../constants/landingContent.js";

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  const menuId = useId();

  const { isAuthenticated } = useAuth();

  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    if (!menuOpen) return;

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur-xl">
      <Container>

        <div className="flex h-18 min-w-0 items-center justify-between gap-4">

          <Logo />

          {/* Desktop Navigation */}

          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-6 lg:flex"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="whitespace-nowrap text-sm font-medium text-slate-600 transition-colors hover:text-indigo-600"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Desktop Authentication */}

          <div className="hidden shrink-0 items-center gap-2 lg:flex">

            {!isAuthenticated && (
              <Link
                to="/login"
                className="inline-flex min-h-10 items-center justify-center whitespace-nowrap rounded-lg px-4 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                Sign In
              </Link>
            )}

            <Link
              to={
                isAuthenticated
                  ? "/homepage"
                  : "/register"
              }
              className="inline-flex min-h-10 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
            >
              {isAuthenticated
                ? "My Dashboard"
                : "Get Started"}

              <ArrowRight size={16} />
            </Link>

          </div>

          {/* Mobile Menu Button */}

          <button
            type="button"
            aria-label={
              menuOpen
                ? "Close navigation"
                : "Open navigation"
            }
            aria-expanded={menuOpen}
            aria-controls={menuId}
            onClick={() =>
              setMenuOpen((previous) => !previous)
            }
            className="grid size-10 shrink-0 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden"
          >
            {menuOpen
              ? <X size={24} />
              : <Menu size={24} />}
          </button>

        </div>

        {/* Mobile Navigation */}

        <nav
          id={menuId}
          aria-label="Mobile navigation"
          hidden={!menuOpen}
          className="border-t border-slate-100 py-4 lg:hidden"
        >
          <div className="flex flex-col gap-2">

            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={closeMenu}
                className="rounded-lg px-3 py-3 text-sm font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-600"
              >
                {link.label}
              </a>
            ))}

            <div className="mt-2 grid gap-2 border-t border-slate-100 pt-4">

              {!isAuthenticated && (
                <Link
                  to="/login"
                  onClick={closeMenu}
                  className="flex min-h-11 items-center justify-center rounded-lg border border-slate-200 font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Sign In
                </Link>
              )}

              <Link
                to={
                  isAuthenticated
                    ? "/homepage"
                    : "/register"
                }
                onClick={closeMenu}
                className="flex min-h-11 items-center justify-center gap-2 rounded-lg bg-indigo-600 font-semibold text-white hover:bg-indigo-700"
              >
                {isAuthenticated
                  ? "My Dashboard"
                  : "Get Started"}

                <ArrowRight size={16} />
              </Link>

            </div>

          </div>
        </nav>

      </Container>
    </header>
  );
};

export default Navbar;