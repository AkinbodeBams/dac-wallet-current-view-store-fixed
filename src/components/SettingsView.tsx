"use client";

import { useState } from "react";
import {
  Key,
  Globe,
  Shield,
  FileText,
  ChevronRight,
  CheckCircle,
  Copy,
  Eye,
  EyeOff,
  CircleAlert,
} from "lucide-react";
import WalletModalShell from "./WalletModalShell";
import { useAppStore } from "@/store/useApp";
import { useAuth } from "@/hooks/useAuth";
import { UserSettings } from "@/types";

type AppSettings = UserSettings;

const DEFAULT_SETTINGS: AppSettings = {
  currency: "USD",
  country: "US",
  twoFactorEnabled: false,
  kycVerified: false,
  recoveryPhrase: "",
  recoveryPhraseConfirmed: false,
};

function generateRecoveryPhrase() {
  const words = [
    "apple",
    "banana",
    "cherry",
    "date",
    "elderberry",
    "fig",
    "grape",
    "honeydew",
    "kiwi",
    "lemon",
    "mango",
    "nectarine",
    "orange",
    "papaya",
    "quince",
    "raspberry",
    "strawberry",
    "tangerine",
    "ugli",
    "vanilla",
    "watermelon",
    "xigua",
    "yam",
    "zucchini",
  ];

  return Array.from(
    { length: 12 },
    () => words[Math.floor(Math.random() * words.length)],
  ).join(" ");
}

export default function SettingsView() {
  const { selectedUser, setSelectedUser } = useAppStore();
  const { user, token, updateUser } = useAuth();

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const effectiveUser = selectedUser || user;

  const settings: AppSettings = {
    ...DEFAULT_SETTINGS,
    ...(effectiveUser?.settings || {}),
    currency:
      effectiveUser?.settings?.currency ||
      effectiveUser?.currency ||
      DEFAULT_SETTINGS.currency,
    country:
      effectiveUser?.settings?.country ||
      effectiveUser?.country ||
      DEFAULT_SETTINGS.country,
    twoFactorEnabled:
      effectiveUser?.settings?.twoFactorEnabled ??
      effectiveUser?.twoFactorEnabled ??
      DEFAULT_SETTINGS.twoFactorEnabled,
  };

  const updateSettings = (patch: Partial<AppSettings>) => {
    const nextSettings: AppSettings = {
      ...settings,
      ...patch,
    };

    updateUser({
      settings: nextSettings,
      currency: nextSettings.currency,
      country: nextSettings.country,
      twoFactorEnabled: nextSettings.twoFactorEnabled,
    });

    if (selectedUser) {
      setSelectedUser({
        ...selectedUser,
        settings: nextSettings,
        currency: nextSettings.currency,
        country: nextSettings.country,
        twoFactorEnabled: nextSettings.twoFactorEnabled,
      });
    }
  };

  const [showRecovery, setShowRecovery] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [updatingPassword, setUpdatingPassword] = useState(false);

  const [recoveryPhrase, setRecoveryPhrase] = useState(
    settings.recoveryPhrase ?? "",
  );
  const [showRecoveryModal, setShowRecoveryModal] = useState(false);
  const [confirmRecoveryInput, setConfirmRecoveryInput] = useState("");
  const [recoveryStep, setRecoveryStep] = useState<"warn" | "confirm">("warn");
  const [recoveryVerified, setRecoveryVerified] = useState(false);

  const handleKYC = () => {
    updateSettings({ kycVerified: true });
  };

  const openRecoveryFlow = () => {
    const phrase = settings.recoveryPhrase || generateRecoveryPhrase();
    setRecoveryPhrase(phrase);
    setShowRecoveryModal(true);
    setRecoveryStep("warn");
    setConfirmRecoveryInput("");
    setRecoveryVerified(false);
  };

  const copyPhrase = async () => {
    try {
      await navigator.clipboard.writeText(recoveryPhrase);
    } catch (error) {
      console.error("Failed to copy phrase:", error);
    }
  };

  const verifyRecoveryPhrase = () => {
    if (confirmRecoveryInput.trim() === recoveryPhrase.trim()) {
      updateSettings({
        recoveryPhrase,
        recoveryPhraseConfirmed: true,
      });
      setRecoveryVerified(true);
      setShowRecovery(true);
    }
  };
  const hasMinLength = newPassword.length >= 8;
  const hasUppercase = /[A-Z]/.test(newPassword);
  const hasLowercase = /[a-z]/.test(newPassword);
  const hasNumber = /\d/.test(newPassword);
  const hasSpecialChar = /[^A-Za-z0-9]/.test(newPassword);
  const passwordsMatch =
    confirmPassword.length > 0 && newPassword === confirmPassword;

  const isPasswordStrong =
    hasMinLength && hasUppercase && hasLowercase && hasNumber && hasSpecialChar;
  const handleChangePassword = async () => {
    setPasswordError("");
    setPasswordSuccess("");

    if (!effectiveUser?.id) {
      setPasswordError("User not found.");
      return;
    }

    if (!currentPassword.trim()) {
      setPasswordError("Current password is required.");
      return;
    }

    if (!newPassword.trim()) {
      setPasswordError("New password is required.");
      return;
    }

    if (!isPasswordStrong) {
      setPasswordError("Your new password does not meet the required rules.");
      return;
    }

    if (!confirmPassword.trim()) {
      setPasswordError("Please confirm your new password.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("New password and confirm password do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      setPasswordError("New password must be different from current password.");
      return;
    }

    try {
      setUpdatingPassword(true);

      const response = await fetch("/api/user/change-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          userId: effectiveUser.id,
          currentPassword,
          newPassword,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result?.error || "Failed to update password");
      }

      setPasswordSuccess("Password updated successfully.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setShowCurrentPassword(false);
      setShowNewPassword(false);
      setShowConfirmPassword(false);
      setTimeout(() => {
        setShowPassword(false);
        setPasswordSuccess("");
      }, 1200);
    } catch (error) {
      console.error("Change password error:", error);
      setPasswordError(
        error instanceof Error ? error.message : "Failed to update password",
      );
    } finally {
      setUpdatingPassword(false);
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="mb-4 text-xl font-semibold">Settings</h2>

      <div className="glass-card rounded-xl p-4">
        <button
          onClick={() => {
            setShowPassword(!showPassword);
            setPasswordError("");
            setPasswordSuccess("");
          }}
          className="flex w-full items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <Key size={20} className="text-muted" />
            <span>Change Password</span>
          </div>
          <ChevronRight
            size={18}
            className={`text-muted transition-transform ${
              showPassword ? "rotate-90" : ""
            }`}
          />
        </button>

        {showPassword && (
          <div className="mt-4 space-y-3">
            <div className="relative">
              <input
                type={showCurrentPassword ? "text" : "password"}
                placeholder="Current password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full rounded-lg border border-border bg-surface-soft px-4 py-2 pr-11"
              />
              <button
                type="button"
                onClick={() => setShowCurrentPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted"
              >
                {showCurrentPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            <div className="relative">
              <input
                type={showNewPassword ? "text" : "password"}
                placeholder="New password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded-lg border border-border bg-surface-soft px-4 py-2 pr-11"
              />
              <button
                type="button"
                onClick={() => setShowNewPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted"
              >
                {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-lg border border-border bg-surface-soft px-4 py-2 pr-11"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted"
              >
                {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            <div className="rounded-lg border border-border bg-surface-soft p-3">
              <p className="mb-2 text-xs font-medium text-foreground">
                Password must contain:
              </p>
              <div className="grid gap-1 text-xs text-muted sm:grid-cols-2">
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
                <p className={hasSpecialChar ? "text-green-500" : ""}>
                  • One special character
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

            {passwordError ? (
              <div className="flex items-start gap-2 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-500">
                <CircleAlert size={16} className="mt-0.5 shrink-0" />
                <span>{passwordError}</span>
              </div>
            ) : null}

            {passwordSuccess ? (
              <div className="flex items-start gap-2 rounded-lg border border-green-500/20 bg-green-500/10 px-3 py-2 text-sm text-green-500">
                <CheckCircle size={16} className="mt-0.5 shrink-0" />
                <span>{passwordSuccess}</span>
              </div>
            ) : null}

            <button
              onClick={handleChangePassword}
              disabled={
                updatingPassword ||
                !currentPassword ||
                !newPassword ||
                !confirmPassword ||
                !isPasswordStrong ||
                !passwordsMatch
              }
              className="w-full rounded-lg bg-primary py-2 text-primary-foreground disabled:cursor-not-allowed disabled:opacity-60"
            >
              {updatingPassword ? "Updating..." : "Update Password"}
            </button>
          </div>
        )}
      </div>

      <div className="glass-card flex items-center justify-between rounded-xl p-4">
        <div className="flex items-center gap-3">
          <Globe size={20} className="text-muted" />
          <span>Currency</span>
        </div>
        <select
          value={settings.currency}
          onChange={(e) => updateSettings({ currency: e.target.value })}
          className="rounded-lg border border-border bg-surface-soft px-3 py-1"
        >
          <option value="USD">USD ($)</option>
          <option value="EUR">EUR (€)</option>
          <option value="GBP">GBP (£)</option>
          <option value="JPY">JPY (¥)</option>
          <option value="NGN">NGN (₦)</option>
        </select>
      </div>

      <div className="glass-card flex items-center justify-between rounded-xl p-4">
        <div className="flex items-center gap-3">
          <Globe size={20} className="text-muted" />
          <span>Country</span>
        </div>
        <select
          value={settings.country}
          onChange={(e) => updateSettings({ country: e.target.value })}
          className="rounded-lg border border-border bg-surface-soft px-3 py-1"
        >
          <option value="US">United States</option>
          <option value="GB">United Kingdom</option>
          <option value="CA">Canada</option>
          <option value="AU">Australia</option>
          <option value="DE">Germany</option>
          <option value="NG">Nigeria</option>
        </select>
      </div>

      <div className="glass-card rounded-xl p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield size={20} className="text-muted" />
            <div>
              <span>2FA Protection</span>
              <p className="mt-1 text-xs text-muted">
                Add an extra sign-in verification layer.
              </p>
            </div>
          </div>
          <button
            onClick={() =>
              updateSettings({
                twoFactorEnabled: !settings.twoFactorEnabled,
              })
            }
            className={`relative inline-flex h-7 w-12 items-center rounded-full transition ${
              settings.twoFactorEnabled ? "bg-primary" : "bg-surface-soft"
            }`}
            aria-label="Toggle 2FA"
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white transition ${
                settings.twoFactorEnabled ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>
      </div>

      <div className="glass-card rounded-xl p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield size={20} className="text-muted" />
            <span>KYC Verification</span>
          </div>
          {settings.kycVerified ? (
            <span className="flex items-center gap-1 text-sm text-green-500">
              <CheckCircle size={16} /> Verified
            </span>
          ) : (
            <button onClick={handleKYC} className="text-sm text-primary">
              Verify Now
            </button>
          )}
        </div>
        {!settings.kycVerified && (
          <p className="mt-2 text-xs text-muted">
            Complete verification to unlock higher limits.
          </p>
        )}
      </div>

      <div className="glass-card rounded-xl p-4">
        <button
          onClick={() => setShowRecovery(!showRecovery)}
          className="flex w-full items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <FileText size={20} className="text-muted" />
            <span>Recovery Phrase</span>
          </div>
          <ChevronRight
            size={18}
            className={`text-muted transition-transform ${
              showRecovery ? "rotate-90" : ""
            }`}
          />
        </button>

        {showRecovery && (
          <div className="mt-4 space-y-3">
            {settings.recoveryPhrase ? (
              <div className="relative rounded-lg bg-surface-soft p-3">
                <p className="pr-10 text-sm font-mono">
                  {settings.recoveryPhrase}
                </p>
                <button
                  onClick={() =>
                    navigator.clipboard.writeText(settings.recoveryPhrase || "")
                  }
                  className="absolute right-2 top-2 rounded p-1 hover:bg-background"
                >
                  <Copy size={14} />
                </button>
              </div>
            ) : (
              <button
                onClick={openRecoveryFlow}
                className="w-full rounded-lg bg-primary/10 py-2 text-primary"
              >
                Generate Recovery Phrase
              </button>
            )}
            <p className="text-xs text-muted">
              Never share your recovery phrase. Store it securely.
            </p>
          </div>
        )}
      </div>

      <p className="pt-4 text-center text-xs text-muted">Dac Wallet</p>

      <WalletModalShell
        isOpen={showRecoveryModal}
        onClose={() => setShowRecoveryModal(false)}
        title="Store your recovery phrase"
        subtitle="Write this down somewhere safe before continuing."
        maxWidthClassName="max-w-xl"
      >
        <div className="space-y-4">
          <div className="rounded-[1.3rem] bg-surface-soft p-4">
            <p className="text-sm font-mono leading-7 text-foreground">
              {recoveryPhrase}
            </p>
          </div>

          {recoveryStep === "warn" ? (
            <>
              <p className="text-sm text-muted">
                Store this phrase offline. Anyone with it can recover your
                wallet.
              </p>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={copyPhrase}
                  className="rounded-2xl border border-border bg-surface-soft px-4 py-2.5 text-sm font-medium text-foreground"
                >
                  Copy phrase
                </button>
                <button
                  onClick={() => setRecoveryStep("confirm")}
                  className="rounded-2xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground"
                >
                  I have stored it
                </button>
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="mb-2 block text-sm font-medium text-foreground">
                  Re-enter the recovery phrase to confirm you stored it
                </label>
                <textarea
                  rows={4}
                  value={confirmRecoveryInput}
                  onChange={(e) => setConfirmRecoveryInput(e.target.value)}
                  className="w-full resize-none rounded-2xl border border-border bg-surface-soft px-4 py-3 text-sm outline-none"
                  placeholder="Type the full recovery phrase here"
                />
              </div>

              {recoveryVerified ? (
                <p className="text-sm text-green-500">
                  Recovery phrase confirmed and saved.
                </p>
              ) : null}

              <button
                onClick={verifyRecoveryPhrase}
                className="rounded-2xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground"
              >
                Confirm recovery phrase
              </button>
            </>
          )}
        </div>
      </WalletModalShell>
    </div>
  );
}
