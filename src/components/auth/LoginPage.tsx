"use client";
import { useAuth } from "@/hooks/useAuth";
import { AlertCircle, Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FC, useMemo, useState } from "react";
import { parseApiResponse } from "@/lib/http/parse-api-response";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const LoginPage: FC = () => {
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const searchParams = useSearchParams();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const router = useRouter();
  const { login } = useAuth();
  const redirect = searchParams.get("redirect") || "/wallet";

  const trimmedEmail = formData.email.trim();
  const isEmailValid = emailRegex.test(trimmedEmail);
  const validationMessage = useMemo(() => {
    if (!trimmedEmail) return "Enter your email address.";
    if (!isEmailValid) return "Enter a valid email address.";
    if (!formData.password) return "Enter your password.";
    return "";
  }, [trimmedEmail, isEmailValid, formData.password]);

  const canSubmit = !isLoading && !validationMessage;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!canSubmit) {
      setError(validationMessage || "Complete the form before logging in.");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: trimmedEmail,
          password: formData.password,
        }),
      });

      const { data, message } = await parseApiResponse(response, "We could not log you in right now.");

      if (!response.ok) {
        const details = Array.isArray((data as any)?.details)
          ? (data as any).details
              .map((detail: any) => detail?.message)
              .filter(Boolean)
              .join(" ")
          : "";
        throw new Error(details || message);
      }

      login(data);
      router.push(redirect);
    } catch (error: any) {
      console.error("Login error:", error);
      setError(error.message || "An error occurred during login.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-card">
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <AlertCircle className="h-5 w-5 text-red-500 dark:text-red-400" />
            <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
          </div>
        </div>
      )}
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-semibold text-crazy">Login</h1>
      </div>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="login-email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Email Address
          </label>
          <div className="relative">
            <input
              id="login-email"
              name="email"
              type="email"
              required
              disabled={isLoading}
              className="w-full rounded-2xl border border-theme bg-background/60 px-4 py-3 text-sm outline-none transition-all focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 disabled:cursor-not-allowed disabled:opacity-70"
              placeholder="Enter your email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>
          {formData.email && !isEmailValid && (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400">Enter a valid email address.</p>
          )}
        </div>

        <div>
          <label htmlFor="login-password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Password
          </label>
          <div className="relative">
            <input
              id="login-password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              disabled={isLoading}
              className="w-full rounded-2xl border border-theme bg-background/60 px-4 py-3 text-sm outline-none transition-all focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 disabled:cursor-not-allowed disabled:opacity-70"
              placeholder="Enter your password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            />
            <button
              type="button"
              disabled={isLoading}
              className="absolute right-3 top-3 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors duration-200 disabled:opacity-50"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
        </div>
        <div className="flex items-center">
          <input
            id="remember-me"
            name="remember-me"
            type="checkbox"
            disabled={isLoading}
            className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 dark:border-dark-600 rounded disabled:opacity-50"
          />
          <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-700 dark:text-gray-300">
            Remember me
          </label>
        </div>
        <div className="text-sm text-muted">
          Forgot your Password? <div className="flex flex-col ">
            <Link href="/auth/forgot-password" className="font-medium text-[var(--primary)] hover:underline">
              Reset Password
            </Link>
            <Link href="/auth/recover" className="font-medium text-[var(--primary)] hover:underline">
              Enter recovery key to regain access
            </Link>
          </div>
        </div>

        {!canSubmit && !isLoading && validationMessage && (
          <p className="text-sm text-muted">{validationMessage}</p>
        )}

        <button
          type="submit"
          disabled={!canSubmit}
          className={`w-full rounded-2xl py-3 text-sm font-medium text-white transition-all duration-200 ${
            canSubmit
              ? "bg-[var(--primary)] shadow-sm hover:-translate-y-0.5 hover:bg-[var(--primary-dark)] hover:shadow-lg active:translate-y-0"
              : "cursor-not-allowed bg-[var(--primary)]/50 opacity-70"
          }`}
        >
          {isLoading ? "Logging in..." : "Login"}
        </button>
      </form>

      <div className="mt-6 space-y-2 text-center text-sm">
        <p className="text-muted">
          Don&apos;t have an account? <Link href="/auth/register" className="font-medium text-[var(--primary)] hover:underline">Register</Link>
        </p>
        <p className="text-muted">
          Have a Secret Phrase? <Link href="/auth/recover" className="font-medium text-[var(--primary)] hover:underline">Import or Recover Wallet</Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
