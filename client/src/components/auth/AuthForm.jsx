import { useState } from "react";

import {
  Link,
  useNavigate,
  useLocation,
} from "react-router";

import {
  FileText,
  CheckCircle2,
  Eye,
  EyeOff,
  ArrowRight,
} from "lucide-react";

import Button from "../common/Button.jsx";

import useAuth
  from "../../hooks/useAuth.js";

const features = [
  "Six professional resume templates",
  "AI-powered resume improvement",
  "Secure cloud resume storage",
  "Create and export professional resumes",
];

const inputClass =
  "h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

const AuthForm = ({
  mode = "login",
}) => {
  const isRegister =
    mode === "register";

  const navigate =
    useNavigate();

  const location =
    useLocation();

  const { login, register } =
    useAuth();

  const [form, setForm] =
    useState({
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    });

  const [showPassword, setShowPassword] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [fieldErrors, setFieldErrors] =
    useState({});

  function handleChange(event) {
    const { name, value } =
      event.target;

    setForm(previous => ({
      ...previous,
      [name]: value,
    }));

    setFieldErrors(previous => ({
      ...previous,
      [name]: "",
    }));

    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (loading) return;

    setError("");
    setFieldErrors({});

    if (
      isRegister &&
      form.password !== form.confirmPassword
    ) {
      setFieldErrors({
        confirmPassword:
          "Passwords do not match.",
      });

      return;
    }

    setLoading(true);

    try {
      if (isRegister) {
        await register({
          name: form.name,
          email: form.email,
          password: form.password,
        });
      } else {
        await login({
          email: form.email,
          password: form.password,
        });
      }

      const from =
        location.state?.from;

      const safePath =
        typeof from === "string" &&
        from.startsWith("/") &&
        !from.startsWith("//") &&
        !from.includes("\\")
          ? from
          : "/homepage";

      navigate(safePath, {
        replace: true,
      });

    } catch (err) {
      setError(err.message);

      const nextErrors = {};

      for (
        const item of err.errors ?? []
      ) {
        nextErrors[item.field] =
          item.message;
      }

      setFieldErrors(nextErrors);

    } finally {
      setLoading(false);
    }
  }

  function renderField(
    name,
    label,
    type = "text",
    autoComplete,
    extra = {}
  ) {
    return (
      <div className="space-y-1.5">
        <label
          htmlFor={name}
          className="text-sm font-medium text-slate-700"
        >
          {label}
        </label>

        <input
          {...extra}
          id={name}
          name={name}
          type={type}
          value={form[name]}
          autoComplete={autoComplete}
          onChange={handleChange}
          className={inputClass}
          aria-invalid={
            Boolean(fieldErrors[name])
          }
          required
        />

        {fieldErrors[name] && (
          <p className="text-xs text-red-600">
            {fieldErrors[name]}
          </p>
        )}
      </div>
    );
  }

  return (
    <main className="grid min-h-dvh bg-white lg:grid-cols-2">

      {/* Brand panel */}

      <aside className="relative hidden flex-col justify-between overflow-hidden bg-linear-to-br from-indigo-950 via-indigo-800 to-violet-700 p-12 text-white lg:flex">

        <Link
          to="/"
          className="flex items-center gap-3 text-xl font-bold"
        >
          <FileText size={28} />
          ResumeAI
        </Link>

        <div className="max-w-lg space-y-8">
          <h1 className="text-5xl font-bold leading-tight">
            Build a resume that opens doors.
          </h1>

          <p className="text-lg leading-relaxed text-indigo-200">
            Create, improve and manage your
            professional resumes from anywhere.
          </p>

          <div className="space-y-4">
            {features.map(feature => (
              <div
                key={feature}
                className="flex items-center gap-3 text-sm"
              >
                <CheckCircle2
                  size={19}
                  className="text-indigo-300"
                />
                {feature}
              </div>
            ))}
          </div>
        </div>

        <p className="text-sm text-indigo-200">
          Your career. Your next opportunity.
        </p>

      </aside>

      {/* Authentication form */}

      <section className="flex items-center justify-center p-5 sm:p-10">

        <div className="w-full max-w-md">

          <Link
            to="/"
            className="mb-8 flex items-center gap-2 font-bold text-indigo-600 lg:hidden"
          >
            <FileText size={24} />
            ResumeAI
          </Link>

          <h2 className="text-3xl font-bold tracking-tight text-slate-900">
            {isRegister
              ? "Create your account"
              : "Welcome back"}
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            {isRegister
              ? "Start building your professional resume."
              : "Sign in to access your resume workspace."}
          </p>

          <form
            onSubmit={handleSubmit}
            className="mt-8 space-y-5"
          >

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            {isRegister &&
              renderField(
                "name",
                "Full Name",
                "text",
                "name",
                {
                  minLength: 2,
                  maxLength: 100,
                  placeholder: "Alex Morgan",
                }
              )}

            {renderField(
              "email",
              "Email Address",
              "email",
              "email",
              {
                placeholder: "you@example.com",
                maxLength: 254,
              }
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="password"
                className="text-sm font-medium text-slate-700"
              >
                Password
              </label>

              <div className="relative">

                <input
                  id="password"
                  name="password"
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  value={form.password}
                  autoComplete={
                    isRegister
                      ? "new-password"
                      : "current-password"
                  }
                  onChange={handleChange}
                  className={`${inputClass} pr-12`}
                  minLength={
                    isRegister
                      ? 8
                      : undefined
                  }
                  required
                />

                <button
                  type="button"
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                  onClick={() =>
                    setShowPassword(v => !v)
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
                >
                  {showPassword
                    ? <EyeOff size={18} />
                    : <Eye size={18} />}
                </button>

              </div>

              {fieldErrors.password && (
                <p className="text-xs text-red-600">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            {isRegister &&
              renderField(
                "confirmPassword",
                "Confirm Password",
                "password",
                "new-password"
              )}

            <Button
              type="submit"
              fullWidth
              size="lg"
              loading={loading}
              disabled={loading}
              rightIcon={
                <ArrowRight size={18} />
              }
            >
              {isRegister
                ? "Create Account"
                : "Sign In"}
            </Button>

          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            {isRegister
              ? "Already have an account? "
              : "Don't have an account? "}

            <Link
              to={
                isRegister
                  ? "/login"
                  : "/register"
              }
              state={location.state}
              className="font-semibold text-indigo-600"
            >
              {isRegister
                ? "Sign In"
                : "Sign Up"}
            </Link>
          </p>

        </div>

      </section>

    </main>
  );
};

export default AuthForm;