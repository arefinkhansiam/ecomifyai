import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { Mail, Lock, User, Eye, EyeOff, ArrowLeft, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";

const searchSchema = z.object({
  mode: z.enum(["signin", "signup", "forgot", "reset"]).optional(),
  redirect: z.string().optional(),
});

export const Route = createFileRoute("/auth")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Sign in to Easibie" },
      {
        name: "description",
        content: "Sign in or create your Easibie account to manage 2D and AI Virtual Try-On experiences.",
      },
    ],
  }),
  component: AuthPage,
});

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
      <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75z" />
    </svg>
  );
}

function AuthPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup" | "forgot" | "reset" | "verify">(
    search.mode ?? "signin",
  );
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [gLoading, setGLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [resetSent, setResetSent] = useState(false);

  const done = () => {
    if (search.redirect) {
      try {
        const target = new URL(search.redirect, window.location.origin);
        if (target.origin === window.location.origin) {
          window.location.href = `${target.pathname}${target.search}${target.hash}`;
          return;
        }
      } catch {
        // Ignore invalid redirect
      }
    }
    navigate({ to: "/dashboard" });
  };

  const friendlyError = (err: any): string => {
    const msg = (err?.message ?? "").toString();
    const code = err?.code ?? err?.error_code ?? "";
    if (code === "invalid_credentials" || /invalid login/i.test(msg)) {
      return "Incorrect email or password. Please check your credentials.";
    }
    if (code === "user_already_exists" || /already registered|already exists/i.test(msg)) {
      return "An account with this email already exists. Try signing in instead.";
    }
    if (code === "weak_password" || /weak|pwned/i.test(msg)) {
      return "Password is too weak. Use at least 8 characters with letters and numbers.";
    }
    if (code === "email_address_invalid" || /invalid.*email/i.test(msg)) {
      return "Please enter a valid email address.";
    }
    if (code === "over_email_send_rate_limit" || /rate limit/i.test(msg)) {
      return "Too many attempts. Please wait a moment and try again.";
    }
    if (/network|fetch/i.test(msg)) {
      return "Network error. Check your connection and try again.";
    }
    return msg || "Authentication failed. Please try again.";
  };

  const switchMode = (next: "signin" | "signup" | "forgot" | "reset") => {
    setMode(next);
    setFormError(null);
    setResetSent(false);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (mode === "forgot") {
      if (!email.trim()) {
        setFormError("Please enter your account email.");
        return;
      }
      setLoading(true);
      try {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/auth?mode=reset`,
        });
        if (error) throw error;
        setResetSent(true);
        toast.success("Password reset link sent.");
      } catch (err: any) {
        setFormError(friendlyError(err));
      } finally {
        setLoading(false);
      }
      return;
    }

    if (mode === "reset") {
      if (password.length < 8) {
        setFormError("Password must be at least 8 characters.");
        return;
      }
      if (password !== confirmPassword) {
        setFormError("Passwords do not match.");
        return;
      }
      setLoading(true);
      try {
        const { error } = await supabase.auth.updateUser({ password });
        if (error) throw error;
        toast.success("Password updated successfully.");
        done();
      } catch (err: any) {
        setFormError(friendlyError(err));
      } finally {
        setLoading(false);
      }
      return;
    }

    if (password.length < 8) {
      setFormError("Password must be at least 8 characters.");
      return;
    }

    if (mode === "signup") {
      if (!fullName.trim()) {
        setFormError("Please enter your name.");
        return;
      }
      if (password !== confirmPassword) {
        setFormError("Passwords do not match.");
        return;
      }
    }

    setLoading(true);
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: fullName.trim() },
            emailRedirectTo: `${window.location.origin}/dashboard`,
          },
        });
        if (error) throw error;
        if (data.session) {
          toast.success("Welcome to Easibie!");
          done();
        } else {
          const { error: signInErr } = await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
          });
          if (signInErr) {
            setMode("verify");
          } else {
            toast.success("Welcome to Easibie!");
            done();
          }
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        toast.success("Signed in.");
        done();
      }
    } catch (err: any) {
      setFormError(friendlyError(err));
    } finally {
      setLoading(false);
    }
  };

  const resendVerification = async () => {
    if (!email.trim()) return;
    setLoading(true);
    try {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: email.trim(),
      });
      if (error) throw error;
      toast.success("Verification email resent.");
    } catch (err: any) {
      toast.error(friendlyError(err));
    } finally {
      setLoading(false);
    }
  };

  const googleSignIn = async () => {
    setFormError(null);
    setGLoading(true);
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: `${window.location.origin}/dashboard`,
    });
    if (result.error) {
      setFormError(result.error.message ?? "Google sign-in failed.");
      setGLoading(false);
      return;
    }
    if (result.redirected) return;
    done();
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#09090B] flex flex-col justify-between px-4 py-8">
      {/* Top Bar */}
      <div className="w-full max-w-[400px] mx-auto flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#71717A] hover:text-[#09090B] transition-colors"
        >
          <ArrowLeft size={14} /> Back to home
        </Link>
        <div className="inline-flex items-center gap-2">
          <img src="/easibie-icon.svg" alt="Easibie" className="w-6 h-6 rounded-md" />
          <span className="text-[13.5px] font-semibold tracking-tight text-[#09090B]">Easibie</span>
        </div>
      </div>

      {/* Main Card */}
      <div className="w-full max-w-[400px] mx-auto my-8">
        <div className="rounded-xl border border-[#E4E4E7] bg-white p-6 sm:p-8 shadow-xs">
          {mode === "verify" ? (
            <div className="text-center py-2">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50 text-emerald-600">
                <CheckCircle2 size={20} />
              </div>
              <h1 className="mt-4 text-[18px] font-semibold tracking-tight text-[#09090B] m-0">
                Check your email
              </h1>
              <p className="mt-2 text-[13px] text-[#71717A] leading-relaxed m-0">
                We sent a verification link to <strong className="text-[#09090B]">{email}</strong>. Confirm your email to access your merchant dashboard.
              </p>
              <div className="mt-6 space-y-2.5">
                <button
                  type="button"
                  disabled={loading}
                  onClick={resendVerification}
                  className="w-full rounded-lg border border-[#E4E4E7] bg-white px-4 py-2.5 text-[13px] font-medium text-[#09090B] hover:bg-[#FAFAFA] disabled:opacity-50"
                >
                  {loading ? "Sending…" : "Resend verification email"}
                </button>
                <button
                  type="button"
                  onClick={() => switchMode("signin")}
                  className="w-full rounded-lg bg-[#09090B] px-4 py-2.5 text-[13px] font-medium text-white hover:bg-[#27272A]"
                >
                  Back to sign in
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="mb-6">
                <h1 className="text-[20px] font-semibold tracking-[-0.02em] text-[#09090B] m-0">
                  {mode === "signup"
                    ? "Create your account"
                    : mode === "forgot"
                      ? "Reset your password"
                      : mode === "reset"
                        ? "Set a new password"
                        : "Sign in to Easibie"}
                </h1>
                <p className="mt-1 text-[13px] text-[#71717A] m-0">
                  {mode === "signup"
                    ? "Launch 2D and AI Virtual Try-On on your store."
                    : mode === "forgot"
                      ? "Enter your email and we will send a recovery link."
                      : mode === "reset"
                        ? "Choose a strong password for your account."
                        : "Welcome back. Enter your credentials to continue."}
                </p>
              </div>

              {formError && (
                <div
                  role="alert"
                  className="mb-4 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-[12.5px] text-red-700"
                >
                  <AlertCircle size={15} className="mt-0.5 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {resetSent && mode === "forgot" && (
                <div className="mb-4 flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-[12.5px] text-emerald-700">
                  <CheckCircle2 size={15} className="mt-0.5 shrink-0" />
                  <span>Password reset link sent to {email}. Check your inbox.</span>
                </div>
              )}

              <form onSubmit={submit} className="space-y-3.5">
                {mode === "signup" && (
                  <div>
                    <label className="block text-[12px] font-medium text-[#09090B] mb-1.5">
                      Full name
                    </label>
                    <div className="relative">
                      <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A]" />
                      <input
                        type="text"
                        required
                        autoComplete="name"
                        placeholder="Alex Morgan"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full rounded-lg border border-[#E4E4E7] bg-white pl-9 pr-3 py-2 text-[13.5px] text-[#09090B] placeholder:text-[#A1A1AA] focus:border-[#155EEF] focus:outline-none focus:ring-2 focus:ring-[#155EEF]/15"
                      />
                    </div>
                  </div>
                )}

                {mode !== "reset" && (
                  <div>
                    <label className="block text-[12px] font-medium text-[#09090B] mb-1.5">
                      Work email
                    </label>
                    <div className="relative">
                      <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A]" />
                      <input
                        type="email"
                        required
                        autoComplete="email"
                        placeholder="you@company.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full rounded-lg border border-[#E4E4E7] bg-white pl-9 pr-3 py-2 text-[13.5px] text-[#09090B] placeholder:text-[#A1A1AA] focus:border-[#155EEF] focus:outline-none focus:ring-2 focus:ring-[#155EEF]/15"
                      />
                    </div>
                  </div>
                )}

                {mode !== "forgot" && (
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-[12px] font-medium text-[#09090B]">
                        {mode === "reset" ? "New password" : "Password"}
                      </label>
                      {mode === "signin" && (
                        <button
                          type="button"
                          onClick={() => switchMode("forgot")}
                          className="text-[12px] font-medium text-[#155EEF] hover:underline"
                        >
                          Forgot password?
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A]" />
                      <input
                        type={showPw ? "text" : "password"}
                        required
                        minLength={8}
                        autoComplete={mode === "signin" ? "current-password" : "new-password"}
                        placeholder={mode === "signin" ? "Enter your password" : "Minimum 8 characters"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full rounded-lg border border-[#E4E4E7] bg-white pl-9 pr-9 py-2 text-[13.5px] text-[#09090B] placeholder:text-[#A1A1AA] focus:border-[#155EEF] focus:outline-none focus:ring-2 focus:ring-[#155EEF]/15"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPw((s) => !s)}
                        aria-label="Toggle password visibility"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-[#09090B]"
                      >
                        {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                  </div>
                )}

                {(mode === "signup" || mode === "reset") && (
                  <div>
                    <label className="block text-[12px] font-medium text-[#09090B] mb-1.5">
                      Confirm password
                    </label>
                    <div className="relative">
                      <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A]" />
                      <input
                        type={showPw ? "text" : "password"}
                        required
                        minLength={8}
                        autoComplete="new-password"
                        placeholder="Re-enter password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full rounded-lg border border-[#E4E4E7] bg-white pl-9 pr-3 py-2 text-[13.5px] text-[#09090B] placeholder:text-[#A1A1AA] focus:border-[#155EEF] focus:outline-none focus:ring-2 focus:ring-[#155EEF]/15"
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#155EEF] px-4 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#1149C7] transition-colors disabled:opacity-60"
                >
                  {loading && <Loader2 size={15} className="animate-spin" />}
                  {loading
                    ? "Please wait…"
                    : mode === "signup"
                      ? "Create account"
                      : mode === "forgot"
                        ? "Send reset link"
                        : mode === "reset"
                          ? "Update password"
                          : "Sign in"}
                </button>
              </form>

              {(mode === "signin" || mode === "signup") && (
                <>
                  <div className="my-5 flex items-center gap-3">
                    <span className="h-px flex-1 bg-[#E4E4E7]" />
                    <span className="text-[11px] font-medium uppercase tracking-wider text-[#A1A1AA]">or</span>
                    <span className="h-px flex-1 bg-[#E4E4E7]" />
                  </div>

                  <button
                    type="button"
                    onClick={googleSignIn}
                    disabled={gLoading}
                    className="w-full inline-flex items-center justify-center gap-2.5 rounded-lg border border-[#E4E4E7] bg-white px-4 py-2.5 text-[13px] font-medium text-[#09090B] hover:bg-[#FAFAFA] transition-colors disabled:opacity-60"
                  >
                    <GoogleIcon />
                    {gLoading ? "Connecting…" : "Continue with Google"}
                  </button>
                </>
              )}

              <div className="mt-6 border-t border-[#E4E4E7] pt-4 text-center text-[12.5px] text-[#71717A]">
                {mode === "signup" ? (
                  <>
                    Already have an account?{" "}
                    <button
                      type="button"
                      onClick={() => switchMode("signin")}
                      className="font-medium text-[#155EEF] hover:underline"
                    >
                      Sign in
                    </button>
                  </>
                ) : mode === "forgot" || mode === "reset" ? (
                  <>
                    Remembered your password?{" "}
                    <button
                      type="button"
                      onClick={() => switchMode("signin")}
                      className="font-medium text-[#155EEF] hover:underline"
                    >
                      Back to sign in
                    </button>
                  </>
                ) : (
                  <>
                    New to Easibie?{" "}
                    <button
                      type="button"
                      onClick={() => switchMode("signup")}
                      className="font-medium text-[#155EEF] hover:underline"
                    >
                      Create an account
                    </button>
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="w-full max-w-[400px] mx-auto text-center text-[11.5px] text-[#71717A]">
        By continuing, you agree to our{" "}
        <Link to="/terms" className="underline hover:text-[#09090B]">
          Terms of Service
        </Link>{" "}
        and{" "}
        <Link to="/privacy" className="underline hover:text-[#09090B]">
          Privacy Policy
        </Link>
        .
      </div>
    </div>
  );
}
