// components/SetNewPassword.tsx
"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Lock,
  Eye,
  EyeOff,
  CheckCircle,
  AlertCircle,
  Shield,
  Key,
  RefreshCw,
  ArrowRight,
  Check,
  Home,
  LogIn,
} from "lucide-react";

interface SetNewPasswordProps {
  token?: string;
  onSubmit: (password: string, token?: string) => Promise<void>;
  onCancel: () => void;
  onSuccess: () => void;
  companyName?: string;
}

interface PasswordStrength {
  score: number;
  message: string;
  color: string;
}

interface PasswordRequirements {
  length: boolean;
  uppercase: boolean;
  lowercase: boolean;
  number: boolean;
  special: boolean;
}

interface FormErrors {
  password?: string;
  confirmPassword?: string;
  general?: string;
}

interface FormData {
  password: string;
  confirmPassword: string;
}

const SetNewPassword: React.FC<SetNewPasswordProps> = ({
  token,
  onSubmit,
  onCancel,
  onSuccess,
  companyName = "CryptoRecovery",
}) => {
  const [formData, setFormData] = useState<FormData>({
    password: "",
    confirmPassword: "",
  });

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState<boolean>(false);

  const [errors, setErrors] = useState<FormErrors>({});
  const [passwordStrength, setPasswordStrength] = useState<PasswordStrength>({
    score: 0,
    message: "",
    color: "text-gray-400",
  });

  const [requirements, setRequirements] = useState<PasswordRequirements>({
    length: false,
    uppercase: false,
    lowercase: false,
    number: false,
    special: false,
  });

  const passwordRequirements = [
    { id: "length", label: "At least 8 characters", met: requirements.length },
    {
      id: "uppercase",
      label: "One uppercase letter",
      met: requirements.uppercase,
    },
    {
      id: "lowercase",
      label: "One lowercase letter",
      met: requirements.lowercase,
    },
    { id: "number", label: "One number", met: requirements.number },
    {
      id: "special",
      label: "One special character (!@#$%^&*)",
      met: requirements.special,
    },
  ];

  const securityTips = [
    "Use a unique password that you don't use elsewhere",
    "Avoid using personal information like birthdays or names",
    "Consider using a password manager to generate and store passwords",
    "Enable two-factor authentication for extra security",
    "Change your password regularly for maximum security",
  ];

  const checkPasswordStrength = useCallback((password: string) => {
    const checks = {
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]+/.test(password),
    };

    const score = Object.values(checks).filter(Boolean).length;
    let message = "";
    let color = "text-gray-400";

    if (score === 0) {
      message = "Very Weak";
      color = "text-red-500";
    } else if (score <= 2) {
      message = "Weak";
      color = "text-orange-500";
    } else if (score <= 3) {
      message = "Fair";
      color = "text-yellow-500";
    } else if (score === 4) {
      message = "Good";
      color = "text-blue-500";
    } else {
      message = "Strong";
      color = "text-green-500";
    }

    setRequirements(checks);
    setPasswordStrength({ score, message, color });
  }, []);

  const handlePasswordChange = useCallback(
    (value: string) => {
      setFormData((prev) => ({ ...prev, password: value }));
      checkPasswordStrength(value);

      if (errors.password) {
        setErrors((prev) => ({ ...prev, password: undefined }));
      }
    },
    [errors.password, checkPasswordStrength]
  );

  const handleConfirmPasswordChange = useCallback(
    (value: string) => {
      setFormData((prev) => ({ ...prev, confirmPassword: value }));

      if (errors.confirmPassword) {
        setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
      }
    },
    [errors.confirmPassword]
  );

  const validateForm = useCallback((): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.password.trim()) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters long";
    } else if (passwordStrength.score < 3) {
      newErrors.password = "Password is too weak. Please make it stronger";
    }

    if (!formData.confirmPassword.trim()) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData.password, formData.confirmPassword, passwordStrength.score]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    event.stopPropagation();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setErrors({});

    try {
      console.log("Starting password reset submission...");
      await onSubmit(formData.password, token);
      console.log("Password reset submission successful");

      setIsSubmitted(true);

      if (onSuccess) {
        setTimeout(() => {
          onSuccess();
        }, 3000);
      }
    } catch (error: any) {
      console.error("Password reset submission failed:", error);
      setErrors({
        general:
          error.message || "Failed to reset password. Please try again later.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const generateRandomPassword = useCallback(() => {
    const uppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const lowercase = "abcdefghijklmnopqrstuvwxyz";
    const numbers = "0123456789";
    const special = "!@#$%^&*()_+-=[]{}|;:,.<>?";

    const allChars = uppercase + lowercase + numbers + special;
    const length = 12;

    let password = "";

    password += uppercase[Math.floor(Math.random() * uppercase.length)];
    password += lowercase[Math.floor(Math.random() * lowercase.length)];
    password += numbers[Math.floor(Math.random() * numbers.length)];
    password += special[Math.floor(Math.random() * special.length)];

    for (let i = 4; i < length; i++) {
      password += allChars[Math.floor(Math.random() * allChars.length)];
    }

    password = password
      .split("")
      .sort(() => Math.random() - 0.5)
      .join("");

    handlePasswordChange(password);
    handleConfirmPasswordChange(password);

    const event = new Event("input", { bubbles: true });
    const passwordInput = document.querySelector('input[name="password"]');
    const confirmInput = document.querySelector(
      'input[name="confirmPassword"]'
    );

    if (passwordInput) {
      (passwordInput as HTMLInputElement).value = password;
      passwordInput.dispatchEvent(event);
    }

    if (confirmInput) {
      (confirmInput as HTMLInputElement).value = password;
      confirmInput.dispatchEvent(event);
    }
  }, [handlePasswordChange, handleConfirmPasswordChange]);

  const PasswordStrengthBar = useCallback(() => {
    const width = (passwordStrength.score / 5) * 100;
    let bgColor = "bg-gray-300";

    if (passwordStrength.score <= 2) bgColor = "bg-red-500";
    else if (passwordStrength.score === 3) bgColor = "bg-yellow-500";
    else if (passwordStrength.score === 4) bgColor = "bg-blue-500";
    else if (passwordStrength.score === 5) bgColor = "bg-green-500";

    return (
      <div className="mt-2">
        <div className="flex justify-between items-center mb-1">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Password Strength
          </span>
          <span className={`text-sm font-semibold ${passwordStrength.color}`}>
            {passwordStrength.message}
          </span>
        </div>
        <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${bgColor}`}
            style={{ width: `${width}%` }}
          />
        </div>
      </div>
    );
  }, [
    passwordStrength.score,
    passwordStrength.message,
    passwordStrength.color,
  ]);

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-indigo-900/20 flex items-center justify-center p-4">
        <div className="max-w-2xl w-full mx-auto">
          <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl overflow-hidden border border-gray-200 dark:border-gray-700">
            <div className="relative px-8 py-12 text-center bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/10 dark:to-emerald-900/10">
              <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-green-400 to-emerald-600 rounded-full mb-8 shadow-lg">
                <CheckCircle className="w-12 h-12 text-white" />
              </div>

              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">
                Password Reset Complete! 🎉
              </h1>

              <p className="text-gray-600 dark:text-gray-300 mb-8 max-w-md mx-auto">
                Your password has been successfully updated. You will be
                redirected to the login page in a few seconds.
              </p>

              <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/10 dark:to-emerald-900/10 rounded-2xl p-6 border border-green-200 dark:border-green-800 max-w-md mx-auto mb-8">
                <div className="flex items-center justify-center space-x-4">
                  <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
                    <Check className="w-5 h-5 text-green-600 dark:text-green-400" />
                  </div>
                  <div className="text-left">
                    <h4 className="font-semibold text-gray-900 dark:text-white">
                      Ready to Log In
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Use your new password to access your account
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={onSuccess}
                  className="px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold rounded-xl shadow-lg transition-all duration-200 transform hover:scale-[1.02] flex items-center justify-center space-x-2"
                >
                  <LogIn className="w-5 h-5" />
                  <span>Go to Login Page</span>
                </button>

                <button
                  onClick={onCancel}
                  className="px-8 py-3 border-2 border-gray-300 dark:border-gray-600 rounded-xl font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center justify-center space-x-2"
                >
                  <Home className="w-5 h-5" />
                  <span>Return to Homepage</span>
                </button>
              </div>
            </div>

            <div className="px-8 py-6 bg-gray-50 dark:bg-gray-900/50 border-t border-gray-200 dark:border-gray-700">
              <div className="text-center">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  © {new Date().getFullYear()} {companyName}. All rights
                  reserved.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-indigo-900/20 flex items-center justify-center p-4">
      <div className="max-w-5xl w-full mx-auto">
        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl overflow-hidden border border-gray-200 dark:border-gray-700">
          <div className="relative px-8 py-12 text-center bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/10 dark:to-purple-900/10">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl mb-6 shadow-lg">
              <Key className="w-10 h-10 text-white" />
            </div>

            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">
              Set New Password
            </h1>

            <p className="text-gray-600 dark:text-gray-300 max-w-md mx-auto">
              Create a strong new password for your {companyName} account
            </p>
          </div>

          <div className="px-8 py-12">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
              <div>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                      New Password *
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Lock className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        type={showPassword ? "text" : "password"}
                        name="password"
                        value={formData.password}
                        onChange={(e) => handlePasswordChange(e.target.value)}
                        className={`block w-full pl-10 pr-12 py-4 border rounded-xl shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 ${
                          errors.password
                            ? "border-red-300 dark:border-red-500 bg-red-50 dark:bg-red-900/20"
                            : "border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700"
                        } text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400`}
                        placeholder="Enter your new password"
                        disabled={isSubmitting}
                        autoComplete="new-password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center"
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                      >
                        {showPassword ? (
                          <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300" />
                        ) : (
                          <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300" />
                        )}
                      </button>
                    </div>

                    {formData.password && <PasswordStrengthBar />}

                    {errors.password && (
                      <p className="text-sm text-red-600 dark:text-red-400 flex items-center mt-1">
                        <AlertCircle className="w-4 h-4 mr-1" />
                        {errors.password}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Confirm Password *
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Lock className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={(e) =>
                          handleConfirmPasswordChange(e.target.value)
                        }
                        className={`block w-full pl-10 pr-12 py-4 border rounded-xl shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 ${
                          errors.confirmPassword
                            ? "border-red-300 dark:border-red-500 bg-red-50 dark:bg-red-900/20"
                            : "border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700"
                        } text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400`}
                        placeholder="Confirm your new password"
                        disabled={isSubmitting}
                        autoComplete="new-password"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        className="absolute inset-y-0 right-0 pr-3 flex items-center"
                        aria-label={
                          showConfirmPassword
                            ? "Hide password"
                            : "Show password"
                        }
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300" />
                        ) : (
                          <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300" />
                        )}
                      </button>
                    </div>

                    {errors.confirmPassword && (
                      <p className="text-sm text-red-600 dark:text-red-400 flex items-center mt-1">
                        <AlertCircle className="w-4 h-4 mr-1" />
                        {errors.confirmPassword}
                      </p>
                    )}

                    {formData.password && formData.confirmPassword && (
                      <div
                        className={`flex items-center mt-1 ${
                          formData.password === formData.confirmPassword
                            ? "text-green-600 dark:text-green-400"
                            : "text-red-600 dark:text-red-400"
                        }`}
                      >
                        {formData.password === formData.confirmPassword ? (
                          <>
                            <Check className="w-4 h-4 mr-1" />
                            <span className="text-sm font-medium">
                              Passwords match
                            </span>
                          </>
                        ) : (
                          <>
                            <AlertCircle className="w-4 h-4 mr-1" />
                            <span className="text-sm font-medium">
                              Passwords do not match
                            </span>
                          </>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-3 text-sm">
                      Password Requirements:
                    </h4>
                    <ul className="space-y-2">
                      {passwordRequirements.map((req) => (
                        <li key={req.id} className="flex items-center">
                          <div
                            className={`w-5 h-5 rounded-full flex items-center justify-center mr-3 ${
                              req.met
                                ? "bg-green-100 dark:bg-green-900/30"
                                : "bg-gray-100 dark:bg-gray-800"
                            }`}
                          >
                            {req.met ? (
                              <Check className="w-3 h-3 text-green-600 dark:text-green-400" />
                            ) : (
                              <div className="w-1.5 h-1.5 rounded-full bg-gray-400 dark:bg-gray-600" />
                            )}
                          </div>
                          <span
                            className={`text-sm ${req.met ? "text-green-700 dark:text-green-400 font-medium" : "text-gray-600 dark:text-gray-400"}`}
                          >
                            {req.label}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <button
                      type="button"
                      onClick={generateRandomPassword}
                      className="mt-4 w-full py-2.5 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/10 dark:to-indigo-900/10 border border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/20 rounded-lg font-medium text-sm transition-colors flex items-center justify-center"
                    >
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Generate Strong Password
                    </button>
                  </div>

                  {errors.general && (
                    <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
                      <p className="text-red-700 dark:text-red-400 flex items-center">
                        <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />
                        {errors.general}
                      </p>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row gap-4 pt-4">
                    <button
                      type="button"
                      onClick={onCancel}
                      disabled={isSubmitting}
                      className="flex-1 py-3 px-6 border-2 border-gray-300 dark:border-gray-600 rounded-xl font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      //   disabled={
                      //     isSubmitting ||
                      //     !formData.password ||
                      //     !formData.confirmPassword ||
                      //     errors.password ||
                      //     errors.confirmPassword
                      //   }
                      className="flex-1 py-3 px-6 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-semibold rounded-xl shadow-lg transition-all duration-200 transform hover:scale-[1.02] disabled:scale-100 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>Resetting Password...</span>
                        </>
                      ) : (
                        <>
                          <Lock className="w-5 h-5" />
                          <span>Reset Password</span>
                          <ArrowRight className="w-5 h-5 ml-2" />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>

              <div className="space-y-8">
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/10 dark:to-indigo-900/10 rounded-2xl p-6 border border-blue-200 dark:border-blue-800">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center">
                    <Shield className="w-5 h-5 mr-2 text-blue-500" />
                    Security Tips
                  </h3>

                  <ul className="space-y-3">
                    {securityTips.map((tip, index) => (
                      <li key={index} className="flex items-start">
                        <div className="flex-shrink-0 mt-1">
                          <div className="w-6 h-6 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                            <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                              {index + 1}
                            </span>
                          </div>
                        </div>
                        <p className="ml-3 text-gray-700 dark:text-gray-300">
                          {tip}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/10 dark:to-pink-900/10 rounded-2xl p-6 border border-purple-200 dark:border-purple-800">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                    Why Strong Passwords Matter
                  </h3>

                  <div className="space-y-4">
                    <div className="flex items-start space-x-3">
                      <div className="flex-shrink-0">
                        <Shield className="w-5 h-5 text-purple-500" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900 dark:text-white">
                          Account Protection
                        </h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                          A strong password is your first line of defense
                          against unauthorized access to your account and
                          sensitive information.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start space-x-3">
                      <div className="flex-shrink-0">
                        <Key className="w-5 h-5 text-purple-500" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900 dark:text-white">
                          Data Security
                        </h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                          Strong passwords make it significantly more difficult
                          for hackers to breach your data and compromise your
                          privacy.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/10 dark:to-emerald-900/10 rounded-2xl border border-green-200 dark:border-green-800">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                    Need Assistance?
                  </h4>
                  <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">
                    If you&lsquo;re having trouble resetting your password or
                    have any questions, our support team is here to help.
                  </p>
                  <a
                    href={`mailto:support@${companyName.toLowerCase()}.com`}
                    className="inline-flex items-center text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium text-sm"
                  >
                    Contact Support Team →
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="px-8 py-6 bg-gray-50 dark:bg-gray-900/50 border-t border-gray-200 dark:border-gray-700">
            <div className="text-center">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                © {new Date().getFullYear()} {companyName}. All rights
                reserved. <span className="mx-2">•</span>{" "}
                <a
                  href="/privacy"
                  className="hover:text-gray-700 dark:hover:text-gray-300"
                >
                  Privacy Policy
                </a>{" "}
                <span className="mx-2">•</span>{" "}
                <a
                  href="/terms"
                  className="hover:text-gray-700 dark:hover:text-gray-300"
                >
                  Terms of Service
                </a>{" "}
                <span className="mx-2">•</span>{" "}
                <a
                  href="/security"
                  className="hover:text-gray-700 dark:hover:text-gray-300"
                >
                  Security
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SetNewPassword;
