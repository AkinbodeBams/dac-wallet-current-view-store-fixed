"use client";

import { useState, useEffect } from "react";
import { CheckCircle, Mail, RefreshCw } from "lucide-react";

interface Props {
  email: string;
  onResendEmail: () => Promise<void>;
  onReturnHome: () => void;
}

export default function ThankYouPage({
  email,
  onResendEmail,
  onReturnHome,
}: Props) {
  const [countdown, setCountdown] = useState(60);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => setCountdown((c) => c - 1), 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  const handleResend = async () => {
    if (countdown > 0 || loading) return;
    setLoading(true);
    try {
      await onResendEmail();
      setCountdown(60);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 4000);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="auth-card text-center space-y-6">
        {/* Icon */}
        <div className="mx-auto w-16 h-16 rounded-full bg-surface-soft flex items-center justify-center">
          <CheckCircle className="w-8 h-8 text-green-500" />
        </div>

        {/* Title */}
        <h1 className="text-2xl font-semibold text-foreground">
          Check your email
        </h1>

        {/* Subtitle */}
        <p className="text-muted text-sm max-w-sm mx-auto">
          We’ve sent a verification link to:
        </p>

        {/* Email */}
        <div className="flex items-center justify-center gap-2 text-sm font-medium bg-surface-soft px-4 py-2 rounded-xl border">
          <Mail className="w-4 h-4" />
          {email}
        </div>

        {/* Instruction */}
        <p className="text-xs text-muted">
          Click the link in the email to activate your account.
        </p>

        {/* Resend */}
        <div className="space-y-2">
          <button
            onClick={handleResend}
            disabled={countdown > 0 || loading}
            className={`w-full py-2 rounded-xl text-sm font-medium transition ${
              countdown > 0 || loading
                ? "bg-surface-soft text-muted cursor-not-allowed"
                : "bg-[var(--primary)] text-white hover:bg-[var(--primary-dark)]"
            }`}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <RefreshCw className="w-4 h-4 animate-spin" />
                Sending...
              </span>
            ) : countdown > 0 ? (
              `Resend in ${countdown}s`
            ) : (
              "Resend Email"
            )}
          </button>

          {success && (
            <p className="text-green-500 text-xs">Email sent successfully</p>
          )}
        </div>

        {/* Footer action */}
        <button
          onClick={onReturnHome}
          className="text-xs text-muted hover:text-foreground transition"
        >
          ← Proceed to my wallet
        </button>
      </div>
    </div>
  );
}
