"use client";

import { Home, Wallet, BarChart3, Settings, LogOut } from "lucide-react";

const views = [
  { id: "home", label: "Home", icon: Home, hint: "Overview" },
  { id: "wallet", label: "Wallet", icon: Wallet, hint: "Assets" },
  { id: "market", label: "Market", icon: BarChart3, hint: "Prices" },
  { id: "settings", label: "Settings", icon: Settings, hint: "Controls" },
] as const;

interface NavigationProps {
  currentView: (typeof views)[number]["id"];
  onViewChange: (view: (typeof views)[number]["id"]) => void;
  onLogout: () => void;
}

export default function Navigation({
  currentView,
  onViewChange,
  onLogout,
}: NavigationProps) {
  return (
    <>
      <aside className="hidden h-screen w-[280px] shrink-0 border-r border-border bg-[color-mix(in_srgb,var(--surface)_78%,transparent)] p-5 backdrop-blur-xl lg:sticky lg:top-0 lg:flex lg:flex-col">
        <div className="rounded-[2rem] border border-border bg-surface px-4 py-4 shadow-[var(--card-shadow)]">
          <p className="text-xs uppercase tracking-[0.24em] text-muted">
            DAC Wallet
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-foreground">
            Portfolio
          </h2>
          <p className="mt-2 text-sm text-muted">
            A cleaner wallet-first experience inspired by modern crypto wallets.
          </p>
        </div>

        <div className="mt-6 space-y-2">
          {views.map(({ id, label, icon: Icon, hint }) => {
            const active = currentView === id;

            return (
              <button
                key={id}
                onClick={() => onViewChange(id)}
                className={`group flex w-full items-center gap-3 rounded-[1.5rem] px-4 py-3 text-left transition duration-200 ${
                  active
                    ? "bg-[linear-gradient(135deg,var(--hero-from),var(--hero-via),var(--hero-to))] text-white shadow-[var(--card-shadow)]"
                    : "bg-transparent text-muted hover:scale-[1.01] hover:bg-surface hover:text-foreground"
                }`}
              >
                <span
                  className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl transition ${
                    active
                      ? "bg-white/12"
                      : "bg-surface-soft text-foreground group-hover:bg-background"
                  }`}
                >
                  <Icon size={20} />
                </span>
                <span>
                  <span className="block text-sm font-semibold">{label}</span>
                  <span
                    className={`block text-xs ${
                      active ? "text-white/65" : "text-muted"
                    }`}
                  >
                    {hint}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-4 space-y-3">
          <button
            onClick={onLogout}
            className="group flex w-full items-center gap-3 rounded-[1.5rem] border border-border bg-surface px-4 py-3 text-left text-muted transition duration-200 hover:scale-[1.01] hover:border-red-500/20 hover:bg-red-500/10 hover:text-red-500 active:scale-[0.99]"
          >
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-surface-soft text-foreground transition group-hover:bg-red-500/10 group-hover:text-red-500">
              <LogOut size={20} />
            </span>
            <span>
              <span className="block text-sm font-semibold">Log out</span>
              <span className="block text-xs text-muted group-hover:text-red-400/80">
                Exit wallet session
              </span>
            </span>
          </button>
        </div>
      </aside>

      <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-[color-mix(in_srgb,var(--surface)_88%,transparent)] px-4 py-2 backdrop-blur-xl lg:hidden">
        <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
          {views.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => onViewChange(id)}
              className={`flex min-w-0 flex-col items-center rounded-2xl px-2 py-2 transition ${
                currentView === id
                  ? "bg-surface-soft text-primary"
                  : "text-muted hover:text-foreground"
              }`}
            >
              <Icon size={20} />
              <span className="mt-1 text-[11px] font-medium">{label}</span>
            </button>
          ))}

          <button
            onClick={onLogout}
            className="flex min-w-0 flex-col items-center rounded-2xl px-2 py-2 text-muted transition hover:bg-red-500/10 hover:text-red-500 active:scale-[0.98]"
          >
            <LogOut size={20} />
            <span className="mt-1 text-[11px] font-medium">Logout</span>
          </button>
        </div>
      </nav>
    </>
  );
}
