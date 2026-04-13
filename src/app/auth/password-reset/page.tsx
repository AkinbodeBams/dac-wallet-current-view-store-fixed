"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Loading from "@/components/Loading";
import Link from "next/link";
import { parseApiResponse } from "@/lib/http/parse-api-response";

function PasswordResetContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const hasMinLength = password.length >= 8;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumber = /\d/.test(password);
  const passwordsMatch =
    confirmPassword.length > 0 && password === confirmPassword;

  const isValid =
    !!token &&
    hasMinLength &&
    hasUppercase &&
    hasLowercase &&
    hasNumber &&
    passwordsMatch;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!token) {
      setError("Invalid or expired reset link.");
      return;
    }

    if (!isValid) {
      setError("Please enter a valid password and confirm it.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await fetch("/api/auth/password-reset", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          password,
          token,
        }),
      });

      const { message } = await parseApiResponse(
        response,
        "Failed to reset password",
      );

      if (!response.ok) {
        throw new Error(message);
      }

      setSuccess(true);

      setTimeout(() => {
        router.push("/auth/login");
      }, 1200);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "An unexpected error occurred",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!token) {
    return (
      <div className="w-full max-w-md">
        {" "}
        <div className="text-center  rounded-[2rem] border border-border bg-surface/95 p-6 shadow-[var(--card-shadow)] backdrop-blur-xl sm:p-8">
          <p className="text-center text-muted">
            You need a valid token to proceed.
          </p>
          <Link
            className="p-2 mt-4 text-cyan-600 hover:text-cyan-300"
            href={"/auth/forgot-password"}
          >
            Forgot Password
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md">
      <div className="rounded-[2rem] border border-border bg-surface/95 p-6 shadow-[var(--card-shadow)] backdrop-blur-xl sm:p-8">
        <div className="mb-6">
          <p className="text-xs uppercase tracking-[0.22em] text-muted">
            Password reset
          </p>
          <h1 className="mt-2 text-2xl font-semibold text-foreground">
            Set a new password
          </h1>
          <p className="mt-2 text-sm text-muted">
            Choose a strong password for your account.
          </p>
        </div>

        {success ? (
          <div className="rounded-2xl border border-green-500/20 bg-green-500/10 px-4 py-3 text-sm text-green-500">
            Password updated successfully. Redirecting to login...
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {!token && (
              <div className="rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-500">
                Invalid or expired reset link.
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                New password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter new password"
                  className="w-full rounded-2xl border border-border bg-surface-soft px-4 py-3 pr-12 text-sm text-foreground outline-none transition focus:border-primary"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted transition hover:text-foreground"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Confirm password
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  className="w-full rounded-2xl border border-border bg-surface-soft px-4 py-3 pr-12 text-sm text-foreground outline-none transition focus:border-primary"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted transition hover:text-foreground"
                >
                  {showConfirmPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div className="rounded-2xl bg-surface-soft px-4 py-3">
              <p className="mb-2 text-xs font-medium text-foreground">
                Password must include:
              </p>
              <div className="grid gap-1 text-xs text-muted">
                <p className={hasMinLength ? "text-green-500" : ""}>
                  • At least 8 characters
                </p>
                <p className={hasUppercase ? "text-green-500" : ""}>
                  • One uppercase letter
                </p>
                <p className={hasLowercase ? "text-green-500" : ""}>
                  • One lowercase letter
                </p>
                <p className={hasNumber ? "text-green-500" : ""}>
                  • One number
                </p>
                <p
                  className={
                    confirmPassword.length === 0
                      ? ""
                      : passwordsMatch
                        ? "text-green-500"
                        : "text-red-500"
                  }
                >
                  • Passwords match
                </p>
              </div>
            </div>

            {error && (
              <div className="rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-500">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={!isValid || submitting}
              className="w-full rounded-2xl bg-primary px-4 py-3 text-sm font-medium text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Updating..." : "Update password"}
            </button>

            <button
              type="button"
              onClick={() => router.push("/auth/login")}
              className="w-full rounded-2xl border border-border bg-surface-soft px-4 py-3 text-sm font-medium text-foreground transition hover:bg-surface"
            >
              Back to login
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function PasswordResetPage() {
  return (
    <Suspense fallback={<Loading />}>
      <PasswordResetContent />
    </Suspense>
  );
}
