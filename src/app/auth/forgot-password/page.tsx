"use client";

import React, { useEffect, useState } from "react";
import {
  Mail,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  ArrowLeft,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { parseApiResponse } from "@/lib/http/parse-api-response";

const ForgotPasswordForm: React.FC = () => {
  const [email, setEmail] = useState("");
  const [submittedEmail, setSubmittedEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; general?: string }>(
    {},
  );
  const router = useRouter();
  const [resendCountdown, setResendCountdown] = useState(0);

  const validateEmail = (value: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(value);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      setErrors({ email: "Email is required" });
      return;
    }

    if (!validateEmail(trimmedEmail)) {
      setErrors({ email: "Please enter a valid email address" });
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmedEmail }),
      });

      const { message } = await parseApiResponse(response, "Failed to send reset link");

      if (!response.ok) {
        throw new Error(message);
      }

      setSubmittedEmail(trimmedEmail);
      setIsSubmitted(true);
      setResendCountdown(60);
      setEmail("");
    } catch (error) {
      setErrors({
        general:
          error instanceof Error
            ? error.message
            : "Failed to send reset link. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendEmail = async () => {
    if (resendCountdown > 0 || !submittedEmail) return;

    setErrors({});
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: submittedEmail }),
      });

      const { message } = await parseApiResponse(response, "Failed to resend reset link");

      if (!response.ok) {
        throw new Error(message);
      }

      setResendCountdown(60);
    } catch (error) {
      setErrors({
        general:
          error instanceof Error
            ? error.message
            : "Failed to resend reset link",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (resendCountdown <= 0) return;

    const timer = setInterval(() => {
      setResendCountdown((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [resendCountdown]);

  const backToLogin = () => {
    router.push("/auth/login");
  };

  return (
    <div className="w-full max-w-md">
      <div className="rounded-[2rem] border border-border bg-surface/95 p-6 shadow-[var(--card-shadow)] backdrop-blur-xl sm:p-8">
        <div className="mb-6">
          <p className="text-xs uppercase tracking-[0.22em] text-muted">
            Account recovery
          </p>
          <h1 className="mt-2 text-2xl font-semibold text-foreground">
            Forgot password
          </h1>
          <p className="mt-2 text-sm text-muted">
            Enter your email and we’ll send you a reset link.
          </p>
        </div>

        {!isSubmitted ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Email address
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-muted">
                  <Mail size={18} />
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  disabled={isSubmitting}
                  className={`w-full rounded-2xl border bg-surface-soft py-3 pl-11 pr-4 text-sm text-foreground outline-none transition ${
                    errors.email
                      ? "border-red-500/40"
                      : "border-border focus:border-primary"
                  }`}
                />
              </div>

              {errors.email ? (
                <div className="flex items-center gap-2 text-sm text-red-500">
                  <AlertCircle size={16} />
                  <span>{errors.email}</span>
                </div>
              ) : null}
            </div>

            {errors.general ? (
              <div className="rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-500">
                {errors.general}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={isSubmitting || !email.trim()}
              className="w-full rounded-2xl bg-primary px-4 py-3 text-sm font-medium text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Sending..." : "Send reset link"}
            </button>

            <button
              type="button"
              onClick={backToLogin}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-border bg-surface-soft px-4 py-3 text-sm font-medium text-foreground transition hover:bg-surface"
            >
              <ArrowLeft size={16} />
              Back to login
            </button>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="rounded-2xl border border-green-500/20 bg-green-500/10 px-4 py-4">
              <div className="flex items-start gap-3">
                <CheckCircle
                  size={18}
                  className="mt-0.5 shrink-0 text-green-500"
                />
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Reset link sent
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    We sent a password reset link to{" "}
                    <span className="font-medium text-foreground">
                      {submittedEmail}
                    </span>
                    .
                  </p>
                </div>
              </div>
            </div>

            {errors.general ? (
              <div className="rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-500">
                {errors.general}
              </div>
            ) : null}

            <button
              type="button"
              onClick={handleResendEmail}
              disabled={resendCountdown > 0 || isSubmitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-border bg-surface-soft px-4 py-3 text-sm font-medium text-foreground transition hover:bg-surface disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw size={16} className="animate-spin" />
                  Resending...
                </>
              ) : resendCountdown > 0 ? (
                `Resend in ${resendCountdown}s`
              ) : (
                "Resend link"
              )}
            </button>

            <button
              type="button"
              onClick={backToLogin}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-3 text-sm font-medium text-primary-foreground transition hover:bg-primary/90"
            >
              Back to login
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ForgotPasswordForm;
