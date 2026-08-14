"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BriefcaseBusiness, LogIn, UserPlus } from "lucide-react";
import { authApi } from "@/lib/api";
import { useAuthStore } from "@/lib/store";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const Icon = mode === "login" ? LogIn : UserPlus;

  async function submit(formData: FormData) {
    setLoading(true);
    setError("");
    try {
      const email = String(formData.get("email"));
      const password = String(formData.get("password"));
      const result =
        mode === "register"
          ? await authApi.register({ email, password, full_name: String(formData.get("full_name")) })
          : await authApi.login({ email, password });
      setAuth(result.access_token, result.user);
      router.push("/dashboard");
    } catch {
      setError("Could not authenticate. Check your details and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <form action={submit} className="w-full max-w-md">
        {/* Card Container */}
        <div className="rounded-2xl border border-gray-200 bg-white/95 shadow-lg shadow-blue-500/10 backdrop-blur-sm p-8 md:p-10">
          {/* Header */}
          <div className="mb-8 flex flex-col items-center text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 text-white shadow-lg">
              <BriefcaseBusiness className="h-7 w-7" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900">Job Tracker</h1>
            <p className="mt-2 text-sm font-medium text-gray-600">
              {mode === "login" ? "Welcome back" : "Start tracking your job search"}
            </p>
          </div>

          {/* Form Fields */}
          <div className="grid gap-4">
            {mode === "register" ? (
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">Full Name</label>
                <input name="full_name" placeholder="Your name" required className="w-full" />
              </div>
            ) : null}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">Email Address</label>
              <input name="email" type="email" placeholder="you@example.com" required className="w-full" />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">Password</label>
              <input name="password" type="password" placeholder="••••••••" required minLength={6} className="w-full" />
            </div>
          </div>

          {/* Error Message */}
          {error ? (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <p className="font-medium">Authentication failed</p>
              <p className="mt-1">{error}</p>
            </div>
          ) : null}

          {/* Submit Button */}
          <button
            className="mt-6 flex w-full items-center justify-center gap-2.5 rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 px-4 py-3 font-semibold text-white shadow-lg shadow-blue-500/30 hover:shadow-lg hover:shadow-blue-500/40 hover:from-blue-700 hover:to-blue-800 disabled:opacity-70"
            disabled={loading}
          >
            <Icon className="h-5 w-5" />
            {loading ? "Processing..." : mode === "login" ? "Sign In" : "Create Account"}
          </button>

          {/* Footer */}
          <p className="mt-6 text-center text-sm text-gray-600">
            {mode === "login" ? "Don't have an account? " : "Already have an account? "}
            <Link
              className="font-semibold text-blue-600 hover:text-blue-700 hover:underline"
              href={mode === "login" ? "/auth/register" : "/auth/login"}
            >
              {mode === "login" ? "Create one" : "Sign in"}
            </Link>
          </p>
        </div>

        {/* Footer Text */}
        <p className="mt-8 text-center text-xs text-gray-500">
          Protected by industry-standard encryption and security practices
        </p>
      </form>
    </main>
  );
}
