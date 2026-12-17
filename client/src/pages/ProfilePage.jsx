import { useState } from "react";

import {
  Link,
  useNavigate,
} from "react-router";

import {
  ArrowLeft,
  LogOut,
  UserRound,
} from "lucide-react";

import Button
  from "../components/common/Button.jsx";

import useAuth
  from "../hooks/useAuth.js";

const ProfilePage = () => {
  const {
    user,
    updateProfile,
    logout,
  } = useAuth();

  const navigate =
    useNavigate();

  const [name, setName] =
    useState(user.name);

  const [avatarUrl, setAvatarUrl] =
    useState(user.avatarUrl ?? "");

  const [busy, setBusy] =
    useState(false);

  const [message, setMessage] =
    useState("");

  const [error, setError] =
    useState("");

  async function handleSave(event) {
    event.preventDefault();

    setBusy(true);
    setError("");
    setMessage("");

    try {
      await updateProfile({
        name,
        avatarUrl,
      });

      setMessage("Profile updated.");

    } catch (err) {
      setError(err.message);

    } finally {
      setBusy(false);
    }
  }

  async function handleLogout() {
    setBusy(true);
    setError("");

    try {
      await logout();

      navigate("/login", {
        replace: true,
      });

    } catch (err) {
      setError(err.message);

    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-dvh bg-slate-50 p-5 sm:p-10">
      <div className="mx-auto max-w-2xl">

        <Link
          to="/homepage"
          className="mb-6 flex items-center gap-2 text-sm text-slate-600"
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </Link>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

          <div className="mb-8 flex items-center gap-4">

            <div className="grid size-16 place-items-center rounded-full bg-indigo-50 text-indigo-600">
              <UserRound size={28} />
            </div>

            <div>
              <h1 className="text-xl font-bold">
                Account Settings
              </h1>

              <p className="text-sm text-slate-500">
                Manage your profile
              </p>
            </div>

          </div>

          <form
            className="space-y-5"
            onSubmit={handleSave}
          >

            <label className="block space-y-2 text-sm">
              Full Name

              <input
                value={name}
                onChange={event =>
                  setName(event.target.value)
                }
                minLength={2}
                maxLength={100}
                required
                className="block h-12 w-full rounded-xl border border-slate-200 px-4"
              />
            </label>

            <label className="block space-y-2 text-sm">
              Email Address

              <input
                value={user.email}
                readOnly
                className="block h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-slate-500"
              />
            </label>

            <label className="block space-y-2 text-sm">
              Avatar URL

              <input
                type="url"
                value={avatarUrl}
                onChange={event =>
                  setAvatarUrl(
                    event.target.value
                  )
                }
                className="block h-12 w-full rounded-xl border border-slate-200 px-4"
              />
            </label>

            {message && (
              <p
                role="status"
                className="text-sm text-emerald-600"
              >
                {message}
              </p>
            )}

            {error && (
              <p
                role="alert"
                className="text-sm text-red-600"
              >
                {error}
              </p>
            )}

            <Button
              type="submit"
              loading={busy}
              disabled={busy}
            >
              Save Changes
            </Button>

          </form>

          <div className="mt-8 border-t border-slate-200 pt-6">

            <Button
              variant="outline"
              disabled={busy}
              onClick={handleLogout}
              leftIcon={<LogOut size={16} />}
            >
              Sign Out
            </Button>

          </div>

        </section>
      </div>
    </main>
  );
};

export default ProfilePage;