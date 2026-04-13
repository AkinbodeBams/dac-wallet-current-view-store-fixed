"use client";
import { FC, FormEvent, useMemo, useState } from "react";
import { AlertCircle, Check, Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { useAppStore } from "@/store/useApp";
import { parseApiResponse } from "@/lib/http/parse-api-response";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const SignUpForm: FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    acceptTerms: false,
  });

  const router = useRouter();
  const { login } = useAuth();
  const { createNotification } = useAppStore();

  const passwordStrength = {
    length: formData.password.length >= 8,
    uppercase: /[A-Z]/.test(formData.password),
    lowercase: /[a-z]/.test(formData.password),
    number: /[0-9]/.test(formData.password),
    special: /[!@#$%^&*(),.?":{}|<>]/.test(formData.password),
  };

  const strengthScore = Object.values(passwordStrength).filter(Boolean).length;
  const trimmedName = formData.name.trim();
  const trimmedEmail = formData.email.trim();
  const isEmailValid = emailRegex.test(trimmedEmail);
  const passwordsMatch =
    formData.confirmPassword.length > 0 &&
    formData.password === formData.confirmPassword;

  const validationMessage = useMemo(() => {
    if (!trimmedName) return "Enter your full name.";
    if (!trimmedEmail) return "Enter your email address.";
    if (!isEmailValid) return "Enter a valid email address.";
    if (!formData.password) return "Create a password.";
    if (strengthScore < 4) return "Your password is not strong enough yet.";
    if (!formData.confirmPassword) return "Confirm your password.";
    if (!passwordsMatch) return "Passwords must match.";
    if (!formData.acceptTerms) return "Accept the terms to continue.";
    return "";
  }, [
    trimmedName,
    trimmedEmail,
    isEmailValid,
    formData.password,
    formData.confirmPassword,
    formData.acceptTerms,
    strengthScore,
    passwordsMatch,
  ]);

  const canSubmit = !isLoading && !validationMessage;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (!canSubmit) {
      setError(validationMessage || "Complete the form before creating an account.");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          password: formData.password,
        }),
      });

      const { data, message } = await parseApiResponse(response, "We could not create your account right now.");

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
      createNotification("You have successfully registered");
      createNotification("Go to settings to update your KYC");

      if (data.user.isEmailVerified) {
        router.push("/wallet");
      } else {
        router.push(`/auth/sent-confirm?email=${encodeURIComponent(trimmedEmail)}`);
      }
    } catch (error: any) {
      console.error("Registration error:", error);
      setError(error.message || "An error occurred during registration.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-card">
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-semibold text-crazy">Register</h1>
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <AlertCircle className="h-5 w-5 text-red-500 dark:text-red-400" />
            <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
          </div>
        </div>
      )}

      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label className="mb-1 block text-sm font-medium text-muted">Name</label>
          <input
            name="name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            type="text"
            placeholder="Your Name"
            disabled={isLoading}
            className="w-full rounded-2xl border border-theme bg-background/60 px-4 py-3 text-sm outline-none transition-all focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 disabled:cursor-not-allowed disabled:opacity-70"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-muted">Email</label>
          <input
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            name="email"
            type="email"
            placeholder="Your Email"
            disabled={isLoading}
            className="w-full rounded-2xl border border-theme bg-background/60 px-4 py-3 text-sm outline-none transition-all focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 disabled:cursor-not-allowed disabled:opacity-70"
          />
          {formData.email && !isEmailValid && (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400">Enter a valid email address.</p>
          )}
        </div>

        <div>
          <label
            htmlFor="signup-password"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="signup-password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              disabled={isLoading}
              className="w-full rounded-2xl border border-theme bg-background/60 px-4 py-3 text-sm outline-none transition-all focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 disabled:cursor-not-allowed disabled:opacity-70"
              placeholder="Create a password"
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

          {formData.password && (
            <div className="mt-3 space-y-2">
              <div className="flex space-x-1">
                {[1, 2, 3, 4, 5].map((level) => (
                  <div
                    key={level}
                    className={`flex-1 h-1 rounded-full ${
                      level <= strengthScore
                        ? level <= 2
                          ? "bg-red-500"
                          : level === 3
                            ? "bg-yellow-500"
                            : level === 4
                              ? "bg-blue-500"
                              : "bg-green-500"
                        : "bg-gray-200 dark:bg-dark-600"
                    }`}
                  />
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="flex items-center space-x-1">
                  <Check className={`h-3 w-3 ${passwordStrength.length ? "text-green-500" : "text-gray-400"}`} />
                  <span className={passwordStrength.length ? "text-green-600 dark:text-green-400" : "text-gray-500 dark:text-gray-400"}>
                    8+ characters
                  </span>
                </div>
                <div className="flex items-center space-x-1">
                  <Check className={`h-3 w-3 ${passwordStrength.uppercase ? "text-green-500" : "text-gray-400"}`} />
                  <span className={passwordStrength.uppercase ? "text-green-600 dark:text-green-400" : "text-gray-500 dark:text-gray-400"}>
                    Uppercase
                  </span>
                </div>
                <div className="flex items-center space-x-1">
                  <Check className={`h-3 w-3 ${passwordStrength.lowercase ? "text-green-500" : "text-gray-400"}`} />
                  <span className={passwordStrength.lowercase ? "text-green-600 dark:text-green-400" : "text-gray-500 dark:text-gray-400"}>
                    Lowercase
                  </span>
                </div>
                <div className="flex items-center space-x-1">
                  <Check className={`h-3 w-3 ${passwordStrength.number ? "text-green-500" : "text-gray-400"}`} />
                  <span className={passwordStrength.number ? "text-green-600 dark:text-green-400" : "text-gray-500 dark:text-gray-400"}>
                    Number
                  </span>
                </div>
                <div className="flex items-center space-x-1">
                  <Check className={`h-3 w-3 ${passwordStrength.special ? "text-green-500" : "text-gray-400"}`} />
                  <span className={passwordStrength.special ? "text-green-600 dark:text-green-400" : "text-gray-500 dark:text-gray-400"}>
                    Special char
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        <div>
          <label
            htmlFor="confirm-password"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
          >
            Confirm Password
          </label>
          <div className="relative">
            <input
              id="confirm-password"
              name="confirmPassword"
              type={showPassword ? "text" : "password"}
              required
              disabled={isLoading}
              className="w-full rounded-2xl border border-theme bg-background/60 px-4 py-3 text-sm outline-none transition-all focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 disabled:cursor-not-allowed disabled:opacity-70"
              placeholder="Confirm your password"
              value={formData.confirmPassword}
              onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
            />
          </div>
          {formData.confirmPassword && !passwordsMatch && (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400">Passwords do not match.</p>
          )}
        </div>

        <div className="flex items-center">
          <input
            id="accept-terms"
            name="acceptTerms"
            type="checkbox"
            disabled={isLoading}
            className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 dark:border-dark-600 rounded disabled:opacity-50"
            checked={formData.acceptTerms}
            onChange={(e) => setFormData({ ...formData, acceptTerms: e.target.checked })}
          />
          <label htmlFor="accept-terms" className="ml-2 block text-sm text-gray-700 dark:text-gray-300">
            I agree to the <button type="button" className="text-primary-600 dark:text-primary-400 hover:text-primary-500 dark:hover:text-primary-300">Terms of Service</button> and <button type="button" className="text-primary-600 dark:text-primary-400 hover:text-primary-500 dark:hover:text-primary-300">Privacy Policy</button>
          </label>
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
          {isLoading ? "Creating account..." : "Register"}
        </button>
      </form>

      <div className="mt-6 space-y-2 text-center text-sm">
        <p className="text-muted">
          Already have an account? <Link href="/auth/login" className="font-medium text-[var(--primary)] hover:underline">Login</Link>
        </p>
        <p className="text-muted">
          Have a Secret Phrase? <Link href="/auth/recover" className="font-medium text-[var(--primary)] hover:underline">Import or Recover Wallet</Link>
        </p>
      </div>
    </div>
  );
};

export default SignUpForm;
