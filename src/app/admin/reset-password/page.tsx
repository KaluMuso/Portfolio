"use client";
import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Lock, Eye, EyeOff, ArrowRight } from "lucide-react";
import { createBrowserClient } from "@/lib/supabase/client";

type Phase = "checking" | "ready" | "invalid" | "done";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const code = searchParams.get("code");

  const [phase, setPhase] = useState<Phase>("checking");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Establish the recovery session: exchange a PKCE `code` if present,
  // otherwise accept a session already created from the email link.
  useEffect(() => {
    let cancelled = false;
    const supabase = createBrowserClient();

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (!cancelled && (event === "PASSWORD_RECOVERY" || (event === "SIGNED_IN" && session))) {
        setPhase((p) => (p === "checking" || p === "invalid" ? "ready" : p));
      }
    });

    (async () => {
      try {
        if (code) {
          const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
          if (cancelled) return;
          if (exchangeError) {
            // May already have been exchanged (e.g. React strict-mode double run).
            const { data } = await supabase.auth.getSession();
            if (!cancelled) setPhase(data.session ? "ready" : "invalid");
            return;
          }
          // Remove the one-time code from the address bar.
          window.history.replaceState(null, "", window.location.pathname);
          setPhase("ready");
          return;
        }
        const { data } = await supabase.auth.getSession();
        if (!cancelled) setPhase(data.session ? "ready" : "invalid");
      } catch {
        if (!cancelled) setPhase("invalid");
      }
    })();

    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
    };
  }, [code]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords don't match.");
      return;
    }
    setLoading(true);
    try {
      const supabase = createBrowserClient();
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) {
        const status = (updateError as { status?: number }).status;
        setError(
          status === 0 || (typeof status === "number" && status >= 500)
            ? "Can't reach the authentication service right now. Please try again in a few minutes."
            : updateError.message || "Could not update your password. Please try again."
        );
        setLoading(false);
        return;
      }
    } catch {
      setError("Can't reach the authentication service right now. Please try again in a few minutes.");
      setLoading(false);
      return;
    }
    setPhase("done");
    setLoading(false);
    router.refresh();
    setTimeout(() => router.push("/admin/dashboard"), 1500);
  };

  const inputClass =
    "w-full bg-[#060608] border border-white/[0.1] rounded-xl pl-11 pr-12 py-3.5 text-sm text-white placeholder-gray-700 focus:outline-none focus:border-blue-500/50 focus:bg-[#080810] transition-all";
  const labelClass = "block text-xs font-black uppercase tracking-[0.15em] text-gray-500 mb-2";

  return (
    <div className="min-h-screen bg-[#060608] flex items-center justify-center px-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-blue-600/5 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-[400px]">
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
          <h1 className="text-2xl font-black text-white mb-1">Set a new password</h1>

          {phase === "checking" && (
            <p className="text-gray-500 text-sm mt-4">Verifying your reset link...</p>
          )}

          {phase === "invalid" && (
            <div className="mt-4 space-y-4">
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs px-4 py-3 rounded-xl font-bold">
                This reset link is invalid or has expired. Request a new one from the sign-in page
                (open the link in the same browser you requested it from).
              </div>
              <Link
                href="/admin/login"
                className="block text-center text-sm font-bold text-blue-400 hover:text-blue-300 transition-colors"
              >
                Back to sign in
              </Link>
            </div>
          )}

          {phase === "done" && (
            <div className="mt-4 bg-green-500/10 border border-green-500/20 text-green-400 text-xs px-4 py-3 rounded-xl font-bold">
              Password updated. Redirecting to the dashboard...
            </div>
          )}

          {phase === "ready" && (
            <>
              <p className="text-gray-500 text-sm mb-8">Choose a new password for your admin account</p>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className={labelClass}>New Password</label>
                  <div className="relative">
                    <Lock size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600 pointer-events-none" />
                    <input
                      type={showPw ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={inputClass}
                      placeholder="At least 8 characters"
                      autoComplete="new-password"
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

                <div>
                  <label className={labelClass}>Confirm Password</label>
                  <div className="relative">
                    <Lock size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600 pointer-events-none" />
                    <input
                      type={showPw ? "text" : "password"}
                      value={confirm}
                      onChange={(e) => setConfirm(e.target.value)}
                      className={inputClass}
                      placeholder="Repeat password"
                      autoComplete="new-password"
                      required
                    />
                  </div>
                </div>

                {error && (
                  <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs px-4 py-3 rounded-xl font-bold">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading || !password || !confirm}
                  className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-40 text-white py-4 rounded-xl font-black text-sm transition-all flex items-center justify-center gap-2 mt-2"
                >
                  {loading ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                      Updating...
                    </>
                  ) : (
                    <>Update password <ArrowRight size={15} /></>
                  )}
                </button>
              </form>
            </>
          )}
        </div>

        <p className="text-center text-xs text-gray-700 mt-6 font-bold">
          Restricted to authorized Vergeo Group personnel
        </p>
      </div>
    </div>
  );
}

export default function AdminResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#060608]" />}>
      <ResetPasswordForm />
    </Suspense>
  );
}
