"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { apiRequest } from "../../lib/api";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setLoading(true);

    try {
      // apiRequest sends credentials: "include" so the JSESSIONID cookie is saved.
      await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: email.trim(),
          password: password,
        }),
      });

      router.replace("/");
    } catch (err) {
      if (err.status) {
        setError(err.message || "Invalid email or password.");
      } else {
        setError(
          "Cannot connect to the backend. Please check that the server is running."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-8 font-sans">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-2xl md:min-h-[600px] md:grid-cols-2">

        {/* Left panel */}
        <section className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-blue-950 via-blue-900 to-blue-700 p-8 text-white md:p-12">
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full border-[35px] border-white/10" />
          <div className="absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-blue-400/20 blur-2xl" />

          <div className="relative z-10">
            <div className="flex items-center gap-3">
              <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-white p-1.5 shadow-lg">
                <img
                  src="/logo.png"
                  alt="Applebay Institute Logo"
                  className="h-full w-full object-contain"
                />
              </div>

              <div>
                <h1 className="text-xl font-extrabold tracking-wide">
                  APPLEBAY
                </h1>
                <p className="text-sm font-semibold text-blue-200">
                  INSTITUTE
                </p>
              </div>
            </div>

            <div className="mt-16">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-200">
                Student Management System
              </p>

              <h2 className="mt-5 text-3xl font-bold leading-tight md:text-4xl">
                Manage your institute with confidence.
              </h2>

              <p className="mt-5 max-w-sm text-sm leading-7 text-blue-100">
                A central place to manage students, courses,
                enrolments and attendance efficiently.
              </p>
            </div>

            <div className="mt-10 space-y-4">
              {[
                "Student registration and records",
                "Course and enrolment management",
                "Daily attendance tracking",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/15 text-sm">
                    ✓
                  </span>
                  <span className="text-sm text-blue-50">{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="relative z-10 mt-12 flex items-center gap-2 text-xs text-blue-200">
            <ShieldCheck size={16} />
            <span>Institute Administration Portal</span>
          </div>
        </section>

        {/* Right panel */}
        <section className="flex items-center justify-center p-7 sm:p-10 md:p-12">
          <div className="w-full max-w-md">
            <div className="mb-8">
              <p className="text-sm font-semibold text-blue-700">
                Welcome back
              </p>

              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                Sign in to your account
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                Enter your credentials to access the administration
                dashboard.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm leading-6 text-red-700"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Email address
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 transition focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-50">
                  <Mail size={19} className="shrink-0 text-slate-400" />

                  <input
                    id="email"
                    type="email"
                    autoComplete="username"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className="min-w-0 flex-1 bg-transparent py-3.5 text-sm text-slate-800 outline-none placeholder:text-slate-400"
                    required
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Password
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 transition focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-50">
                  <LockKeyhole size={19} className="shrink-0 text-slate-400" />

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className="min-w-0 flex-1 bg-transparent py-3.5 text-sm text-slate-800 outline-none placeholder:text-slate-400"
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="shrink-0 text-slate-400 transition hover:text-blue-700"
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-800 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-900/15 transition hover:bg-blue-900 disabled:opacity-60"
              >
                {loading ? "Signing in..." : "Sign In"}
                <ArrowRight size={18} />
              </button>
            </form>

            <div className="mt-8 border-t border-slate-100 pt-6 text-center">
              <div className="flex items-center justify-center gap-2 text-sm text-slate-500">
                <ShieldCheck size={16} className="text-blue-700" />
                <span>Secure Institute Administration Portal</span>
              </div>

              <p className="mt-6 text-xs text-slate-400">
                © {new Date().getFullYear()} Applebay Institute.
                <br />
                Student Management System.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}