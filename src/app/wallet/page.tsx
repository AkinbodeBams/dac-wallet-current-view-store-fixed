"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import NotificationBell from "@/components/NotificationBell";
import HomeView from "@/components/HomeView";
import WalletView from "@/components/WalletView";
import MarketView from "@/components/MarketView";
import SettingsView from "@/components/SettingsView";
import Navigation from "@/components/Navigation";
import SkeletonLoader from "@/components/SkeletonLoader";
import ThemeToggle from "@/components/ThemeToggle";
import { useAuth } from "@/hooks/useAuth";
import { useAppStore } from "@/store/useApp";
import { User } from "@/types";
import { WalletAppView } from "@/types/appTypes";
import SendModal from "@/components/SendModal";
import AddUserCrypto from "@/components/AddUserCrypto";
import SwapModal from "@/components/SwapModal";
import ReceiveModal from "@/components/ReceiveModal";

export default function WalletPage() {
  const router = useRouter();
  const { loadWallets, userWallets, loadRates, currentView, setCurrentView } = useAppStore();
  // const { isLoading, initializeWallet, settings, lastError } = useWalletStore();
  const {
    token,
    isAuthenticated,
    isLoading: authLoading,
    user,
    logout,
  } = useAuth();
  useEffect(() => {
    if (authLoading) return;
    if (!token || !isAuthenticated) {
      router.replace("/auth/login");
      return;
    }
  }, [authLoading, token, isAuthenticated, user?.id, router]);
  useEffect(() => {
    if (user?.id) loadWallets(user.id);
  }, [user?.id]);

  useEffect(() => {
    if (!user || userWallets.length === 0) return;

    const symbols = Array.from(
      new Set(
        userWallets
          .map((w) =>
            String(w.currency || "")
              .trim()
              .toUpperCase(),
          )
          .filter(Boolean),
      ),
    );

    if (symbols.length > 0) {
      loadRates(symbols, user as User);
    }
  }, [user, userWallets, loadRates]);
  if (authLoading) {
    return <SkeletonLoader />;
  }

  if (!user) {
    return <SkeletonLoader />;
  }
  const handleLogout = async () => {
    await logout();
    router.replace("/auth/login");
  };
  return (
    <div className="min-h-screen bg-background lg:flex">
      <Navigation
        currentView={currentView}
        onViewChange={setCurrentView}
        onLogout={handleLogout}
      />

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 border-b border-border bg-[color-mix(in_srgb,var(--background)_82%,transparent)] px-4 py-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="mt-1 text-xl text-muted ">
                Welcome back, <span className="capitalize">{user.name}</span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <NotificationBell />
            </div>
          </div>
        </header>

        <main className="px-4 py-6 pb-28 sm:px-6 lg:px-8 lg:pb-8">
          <div className="mx-auto max-w-7xl">
            {currentView === "home" && <HomeView />}
            {currentView === "wallet" && <WalletView />}
            {currentView === "market" && <MarketView />}
            {currentView === "settings" && <SettingsView />}
          </div>
        </main>
      </div>
      <AddUserCrypto />
      <SendModal />
      <SwapModal />
      <ReceiveModal />
    </div>
  );
}
