"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { User } from "../types";
import { AuthResponse } from "../app/lib/auth/types";

type UserSettings = {
  currency: string;
  country: string;
  twoFactorEnabled: boolean;
  kycVerified: boolean;
  recoveryPhrase?: string;
  recoveryPhraseConfirmed?: boolean;
};

const defaultUserSettings: UserSettings = {
  currency: "USD",
  country: "US",
  twoFactorEnabled: false,
  kycVerified: false,
  recoveryPhrase: "",
  recoveryPhraseConfirmed: false,
};

const normalizeUser = (user: User | null): User | null => {
  if (!user) return null;

  const settings = {
    ...defaultUserSettings,
    ...(user.settings || {}),
  };

  return {
    ...user,
    settings,
    currency: user.currency || settings.currency,
    country: user.country || settings.country,
  };
};

interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  login: (data: AuthResponse) => void;
  logout: () => void;
  updateUser: (user: Partial<User>) => void;
  setLoading: (loading: boolean) => void;
  loadUser: (userId?: string) => void;
}

export const useAuth = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: true,

      loadUser: async (userId?: string) => {
        if (!userId) {
          set({ isLoading: false });
          return;
        }

        set({ isLoading: true });

        try {
          const res = await fetch(`/api/user?id=${userId}`);

          if (!res.ok) {
            throw new Error("Failed to fetch user");
          }

          const resJson = await res.json();
          const data: User = resJson.data;
          const normalizedUser = normalizeUser(data);

          set({
            user: normalizedUser,
            isAuthenticated: !!normalizedUser,
            isLoading: false,
          });
        } catch (error) {
          console.error("Error loading user:", error);
          set({ isLoading: false });
        }
      },

      login: (data: AuthResponse) => {
        if (typeof window !== "undefined") {
          document.cookie = `auth-token=${data.token}; path=/; max-age=${
            7 * 24 * 60 * 60
          }; SameSite=Lax`;
        }

        const normalizedUser = normalizeUser(data.user);

        set({
          user: normalizedUser,
          token: data.token,
          refreshToken: data.refreshToken,
          isAuthenticated: true,
          isLoading: false,
        });
      },

      logout: async () => {
        const { token } = get();

        try {
          if (token) {
            await fetch("/api/auth/logout", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
            });
          }
        } catch (error) {
          console.error("Logout request failed:", error);
        }

        if (typeof window !== "undefined") {
          document.cookie =
            "auth-token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
        }

        set({
          user: null,
          token: null,
          refreshToken: null,
          isAuthenticated: false,
          isLoading: false,
        });

        if (typeof window !== "undefined") {
          localStorage.removeItem("auth-storage");
        }
      },

      updateUser: (userData: Partial<User>) => {
        const { user } = get();
        if (!user) return;

        const mergedUser: User = {
          ...user,
          ...userData,
          settings: {
            ...(user.settings || defaultUserSettings),
            ...(userData.settings || {}),
          },
        };

        const normalizedUser = normalizeUser(mergedUser);

        set({
          user: normalizedUser,
        });
      },

      setLoading: (loading: boolean) => {
        set({ isLoading: loading });
      },
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => {
        if (!state) return;

        const normalizedUser = normalizeUser(state.user);

        if (normalizedUser) {
          state.user = normalizedUser;
        }

        state.setLoading(false);
      },
    },
  ),
);
