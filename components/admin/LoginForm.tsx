"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { Lock } from "lucide-react";
import {
  adminFetch,
  ensureCsrfToken,
  setAdminCsrfToken,
} from "@/lib/admin/client";

export default function LoginForm({ authConfigured }: { authConfigured: boolean }) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    ensureCsrfToken(true).catch(() => {});
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const res = await adminFetch<{ ok: true; csrfToken: string }>(
        "/api/admin/auth/login",
        {
          method: "POST",
          body: JSON.stringify({ username, password }),
        }
      );
      setAdminCsrfToken(res.csrfToken);
      router.replace("/admin/dashboard");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Invalid username or password."
      );
      setPassword("");
      ensureCsrfToken(true).catch(() => {});
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10 bg-gradient-to-b from-[#FAF7F0] to-[#F3E7CC]">
      <div className="w-full max-w-sm rounded-3xl border border-[#E7DCC8] bg-white p-6 sm:p-8 shadow-xl shadow-[#2B1D0E]/10">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="relative h-16 w-16 mb-3">
            <Image
              src="/images/logo.png"
              alt="Sunaulo Jyoti"
              fill
              priority
              sizes="64px"
              className="object-contain"
            />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#2B1D0E]">
            Sunaulo Jyoti
          </h1>
          <p className="mt-1 text-xs font-medium uppercase tracking-widest text-[#C96F05]">
            Admin Sign In
          </p>
        </div>

        {!authConfigured && (
          <div className="mb-5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900 leading-relaxed">
            <strong>Server setup required:</strong> Set{" "}
            <code className="rounded bg-amber-100 px-1">ADMIN_USERNAME</code> and{" "}
            <code className="rounded bg-amber-100 px-1">ADMIN_PASSWORD_HASH</code> in
            your environment settings. Sign-in is disabled until configured.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="admin-username"
              className="block text-sm font-semibold text-[#2B1D0E]"
            >
              Username
            </label>
            <input
              id="admin-username"
              name="username"
              type="text"
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect="off"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full min-h-[48px] rounded-xl border border-neutral-300 bg-white px-3.5 text-base text-[#2B1D0E] outline-none transition-colors focus:border-[#C96F05] focus:ring-2 focus:ring-[#C96F05]/20"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="admin-password"
              className="block text-sm font-semibold text-[#2B1D0E]"
            >
              Password
            </label>
            <input
              id="admin-password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full min-h-[48px] rounded-xl border border-neutral-300 bg-white px-3.5 text-base text-[#2B1D0E] outline-none transition-colors focus:border-[#C96F05] focus:ring-2 focus:ring-[#C96F05]/20"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || !authConfigured}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#C96F05] px-4 py-3 text-base font-semibold text-white shadow-sm transition-colors hover:bg-[#a85b04] disabled:opacity-50"
          >
            <Lock className="h-4 w-4" />
            <span>{submitting ? "Signing in..." : "Sign In"}</span>
          </button>
        </form>

        <p className="mt-6 text-center text-[11px] text-neutral-500">
          Authorized Jyoti Food Product administrator only.
        </p>
      </div>
    </div>
  );
}
