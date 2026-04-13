"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import ThemeToggle from "./ThemeToggle";

const navItems = [
  { label: "Home", href: "#banner" },
  { label: "Features & Services", href: "#about" },
  { label: "Earnings & Rewards", href: "#earning" },
  { label: "Security & Privacy", href: "#services" },
  { label: "Supports & Tickets", href: "#contact" },
];

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header className="sticky top-0 z-50 px-2 pt-3 sm:px-3 lg:px-4">
      <div
        className={`site-container w-full rounded-[28px] border transition-all duration-300 ${
          scrolled
            ? "border-theme bg-surface/88 shadow-[var(--card-shadow)] backdrop-blur-xl"
            : "border-transparent bg-transparent"
        }`}
      >
        <div className="flex h-[76px] items-center justify-between px-4 sm:px-5 lg:px-7 xl:px-8">
          <Link href="/" className="flex shrink-0 items-center">
            <Image
              src="/images/logo/logo-full0ce6.png"
              alt="Digital Assets Coins"
              width={150}
              height={40}
              className="h-auto w-auto max-w-[140px] sm:max-w-[150px]"
              priority
            />
          </Link>

          <nav className="hidden lg:flex items-center gap-1 rounded-full border border-theme bg-surface/70 p-1 backdrop-blur-xl">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="rounded-full px-4 py-2 text-sm font-medium text-muted transition-all duration-200 hover:bg-white/70 hover:text-foreground dark:hover:bg-white/10"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden sm:block">
              <ThemeToggle />
            </div>
            <Link
              href="/auth/register"
              className="hidden sm:inline-flex items-center justify-center rounded-full bg-[var(--primary)] px-5 py-2.5 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-[var(--primary-dark)]"
            >
              GET STARTED
            </Link>
            <button
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-theme bg-surface/80 text-foreground backdrop-blur lg:hidden"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="border-t border-theme lg:hidden">
            <nav className="space-y-2 px-4 py-4 sm:px-6">
              <div className="sm:hidden pb-2">
                <ThemeToggle />
              </div>
              {navItems.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-2xl px-4 py-3 text-base font-medium text-foreground transition-colors hover:bg-white/70 dark:hover:bg-white/10"
                >
                  {item.label}
                </a>
              ))}
              <div className="grid grid-cols-1 gap-2 border-t border-theme pt-3">
                <Link href="/auth/register" onClick={() => setMobileOpen(false)} className="rounded-2xl bg-[var(--primary)] px-4 py-3 text-center text-base font-semibold text-white">
                  Register
                </Link>
                <Link href="/auth/login" onClick={() => setMobileOpen(false)} className="rounded-2xl border border-theme px-4 py-3 text-center text-base font-medium text-foreground">
                  Login
                </Link>
                <Link href="/auth/recover" onClick={() => setMobileOpen(false)} className="rounded-2xl border border-theme px-4 py-3 text-center text-base font-medium text-foreground">
                  Recover Wallet
                </Link>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
