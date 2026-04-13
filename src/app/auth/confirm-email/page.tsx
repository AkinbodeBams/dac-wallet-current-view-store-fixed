"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, XCircle, Loader2, ArrowRight } from "lucide-react";
import { parseApiResponse } from "@/lib/http/parse-api-response";
import { useAppStore } from "@/store/useApp";

export default function ConfirmEmailPage() {
  const router = useRouter();
  const { createNotification } = useAppStore();

  const [status, setStatus] = useState<"loading" | "success" | "error">(
    "loading",
  );
  const [message, setMessage] = useState("Verifying your email...");
  const [countdown, setCountdown] = useState(3);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");

    if (!token) {
      setStatus("error");
      setMessage("Invalid or missing verification link.");
      return;
    }

    async function verifyEmail() {
      try {
        const res = await fetch("/api/auth/verify-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        });

        const { data, message } = await parseApiResponse(
          res,
          "Verification link is invalid or expired.",
        );

        if (data?.success) {
          setStatus("success");
          setMessage("Your email has been verified successfully.");
          createNotification("Your email has been verified successfully.");
        } else {
          setStatus("error");
          setMessage(message || "Verification link is invalid or expired.");
        }
      } catch {
        setStatus("error");
        setMessage("Something went wrong during verification.");
      }
    }

    verifyEmail();
  }, []);

  // ✅ auto redirect after success
  useEffect(() => {
    if (status !== "success") return;

    if (countdown <= 0) {
      router.push("/wallet");
      return;
    }

    const timer = setTimeout(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [status, countdown, router]);

  return (
    <div className="space-y-6 text-center">
      {/* ICON */}
      <div className="flex justify-center">
        {status === "loading" && (
          <div className="h-20 w-20 rounded-3xl flex items-center justify-center bg-slate-100 dark:bg-white/10">
            <Loader2 className="h-10 w-10 animate-spin text-slate-600 dark:text-slate-300" />
          </div>
        )}

        {status === "success" && (
          <div className="h-20 w-20 rounded-3xl flex items-center justify-center bg-green-500/10">
            <CheckCircle2 className="h-10 w-10 text-green-600" />
          </div>
        )}

        {status === "error" && (
          <div className="h-20 w-20 rounded-3xl flex items-center justify-center bg-red-500/10">
            <XCircle className="h-10 w-10 text-red-600" />
          </div>
        )}
      </div>

      {/* TITLE */}
      <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white">
        {status === "loading" && "Verifying your email"}
        {status === "success" && "Verification complete"}
        {status === "error" && "Verification failed"}
      </h1>

      {/* MESSAGE */}
      <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-md mx-auto">
        {message}
      </p>

      {/* SUCCESS ACTION */}
      {status === "success" && (
        <div className="space-y-4">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Redirecting to wallet in {countdown}s...
          </p>

          <Link
            href="/wallet"
            className="inline-flex items-center justify-center rounded-2xl bg-slate-900 text-white px-5 py-3 text-sm font-semibold hover:opacity-90 dark:bg-white dark:text-slate-900"
          >
            Go to wallet
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </div>
      )}

      {/* ERROR ACTION */}
      {status === "error" && (
        <div className="space-y-4">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Request a new verification email or contact support.
          </p>

          <Link
            href="/auth/register"
            className="inline-flex items-center justify-center rounded-2xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-white/10 dark:text-white dark:hover:bg-white/[0.05]"
          >
            Try again
          </Link>
        </div>
      )}
    </div>
  );
}
