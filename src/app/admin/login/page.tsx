"use client";
import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import { Mail, Lock, Eye, EyeOff, ArrowRight } from "lucide-react";
import { createBrowserClient } from "@/lib/supabase/client";

const MSG_INVALID = "Invalid email or password. Please try again.";
const MSG_UNREACHABLE =
  "Can't reach the authentication service right now. Please try again in a few minutes.";
const MSG_UNAUTHORIZED =
  "This account isn't authorized to access the admin panel. Sign in with an admin account.";

type AuthErrorLike = { message?: string; status?: number; code?: string; name?: string };

/** Map a Supabase auth error (or thrown fetch failure) to a friendly message. */
function describeAuthError(err: unknown): string {
  const e = (err ?? {}) as AuthErrorLike;
  const msg = (e.message ?? "").toLowerCase();
  const code = e.code ?? "";
  const status = e.status;

  if (code === "email_not_confirmed" || msg.includes("email not confirmed")) {
    return "Your email address hasn't been confirmed yet. Check your inbox for the confirmation link.";
  }
  if (status === 429 || code === "over_request_rate_limit" || code === "over_email_send_rate_limit" || msg.includes("rate limit")) {
    return "Too many attempts. Please wait a few minutes before trying again.";
  }
  if (
    e.name === "AuthRetryableFetchError" ||
    status === 0 ||
    (typeof status === "number" && status >= 500) ||
    msg.includes("failed to fetch") ||
    msg.includes("networkerror") ||
    msg.includes("network request failed") ||
    msg.includes("fetch failed") ||
    msg.includes("load failed")
  ) {
    return MSG_UNREACHABLE;
  }
  if (code === "invalid_credentials" || msg.includes("invalid login credentials") || status === 400) {
    return MSG_INVALID;
  }
  return MSG_INVALID;
}

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/admin/dashboard";

  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw]     = useState(false);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState(
    searchParams.get("error") === "unauthorized" ? MSG_UNAUTHORIZED : ""
  );
  const [info, setInfo]         = useState("");
  const [resetting, setResetting] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);
    try {
      const supabase = createBrowserClient();
      const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
      if (authError) {
        setError(describeAuthError(authError));
        setLoading(false);
        return;
      }
    } catch (err) {
      setError(describeAuthError(err));
      setLoading(false);
      return;
    }
    // refresh() rehydrates the server-side session before navigating.
    router.refresh();
    router.push(redirectTo);
  };

  const handleForgotPassword = async () => {
    setError("");
    setInfo("");
    if (!email.trim()) {
      setError("Enter your email address above, then click \"Forgot password?\".");
      return;
    }
    setResetting(true);
    try {
      const supabase = createBrowserClient();
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/admin/reset-password`,
      });
      if (resetError) {
        setError(describeAuthError(resetError));
      } else {
        setInfo("If that email belongs to an admin account, a password reset link is on its way.");
      }
    } catch (err) {
      setError(describeAuthError(err));
    }
    setResetting(false);
  };

  return (
    <div className="min-h-screen bg-[#060608] flex items-center justify-center px-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-blue-600/5 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-[400px]">
        {/* Logo */}
        <div className="flex items-center justify-center gap-3 mb-10">
          <div className="relative w-10 h-10 rounded-xl overflow-hidden">
            <Image src="/Vergeo5.png" alt="Vergeo Group" fill className="object-cover" />
          </div>
          <div>
            <p className="font-black text-lg bg-gradient-to-r from-blue-400 via-indigo-400 to-violet-400 bg-clip-text text-transparent leading-none">
              Vergeo Group
            </p>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-600">Admin Panel</p>
          </div>
        </div>

        <div className="bg-[#0d0d14] border border-white/[0.08] rounded-3xl p-8 shadow-2xl">
          <h1 className="text-2xl font-black text-white mb-1">Welcome back</h1>
          <p className="text-gray-500 text-sm mb-8">Sign in to the control panel</p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-black uppercase tracking-[0.15em] text-gray-500 mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600 pointer-events-none" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#060608] border border-white/[0.1] rounded-xl pl-11 pr-4 py-3.5 text-sm text-white placeholder-gray-700 focus:outline-none focus:border-blue-500/50 focus:bg-[#080810] transition-all"
                  placeholder="you@vergeo.company"
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-[0.15em] text-gray-500 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600 pointer-events-none" />
                <input
                  type={showPw ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#060608] border border-white/[0.1] rounded-xl pl-11 pr-12 py-3.5 text-sm text-white placeholder-gray-700 focus:outline-none focus:border-blue-500/50 focus:bg-[#080810] transition-all"
                  placeholder="••••••••••"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-400 transition-colors"
                >
                  {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <div className="flex justify-end -mt-1">
              <button
                type="button"
                onClick={handleForgotPassword}
                disabled={resetting}
                className="text-xs font-bold text-blue-400 hover:text-blue-300 disabled:opacity-50 transition-colors"
              >
                {resetting ? "Sending reset link..." : "Forgot password?"}
              </button>
            </div>

            {info && (
              <div className="bg-green-500/10 border border-green-500/20 text-green-400 text-xs px-4 py-3 rounded-xl font-bold">
                {info}
              </div>
            )}

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs px-4 py-3 rounded-xl font-bold">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !email || !password}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-40 text-white py-4 rounded-xl font-black text-sm transition-all flex items-center justify-center gap-2 mt-2"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                  Signing in...
                </>
              ) : (
                <>Sign in <ArrowRight size={15} /></>
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-gray-700 mt-6 font-bold">
          Restricted to authorized Vergeo Group personnel
        </p>
      </div>
    </div>
  );
}

/**
 * useSearchParams() requires a Suspense boundary in Next 15+. Without it the
 * page bails out of static rendering and prerender fails at build time.
 */
export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#060608]" />}>
      <AdminLoginForm />
    </Suspense>
  );
}
