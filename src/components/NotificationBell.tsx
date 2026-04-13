"use client";

import { useEffect, useState } from "react";
import { Bell, Check } from "lucide-react";
import { useAppStore } from "@/store/useApp";

export default function NotificationBell() {
  const [open, setOpen] = useState(false);

  const {
    notifications,
    loadNotifications,
    markNotificationRead,
    markAllNotificationsRead,
  } = useAppStore();

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const formatTime = (timestamp: string | Date) => {
    const time = new Date(timestamp).getTime();
    const diff = Date.now() - time;

    if (diff < 60_000) return "Just now";
    if (diff < 3_600_000) return `${Math.floor(diff / 60_000)} min ago`;
    if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)} hours ago`;

    return new Date(timestamp).toLocaleDateString();
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="relative inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-border bg-surface text-foreground shadow-[var(--card-shadow)] transition hover:scale-[1.02]"
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="absolute right-2.5 top-2.5 h-2.5 w-2.5 rounded-full border-2 border-[var(--background)] bg-red-500" />
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-14 z-50 w-[22rem] overflow-hidden rounded-[1.6rem] border border-white/12 bg-[rgba(9,13,24,0.82)] shadow-[0_24px_70px_rgba(15,23,42,0.34)] backdrop-blur-2xl supports-[backdrop-filter]:bg-[rgba(9,13,24,0.72)] dark:border-white/10">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <h4 className="font-semibold text-white">Notifications</h4>

              {unreadCount > 0 && (
                <button
                  onClick={markAllNotificationsRead}
                  className="inline-flex items-center gap-1 text-xs font-medium text-primary"
                >
                  <Check size={12} /> Mark all read
                </button>
              )}
            </div>

            <div className="max-h-96 overflow-y-auto p-2">
              {notifications.length === 0 ? (
                <p className="p-4 text-center text-sm text-white/70">
                  No notifications
                </p>
              ) : (
                notifications.map((notif) => (
                  <button
                    key={notif.id}
                    onClick={() => markNotificationRead(notif.id)}
                    className={`mb-2 w-full rounded-2xl border px-4 py-3 text-left backdrop-blur-xl transition last:mb-0 ${
                      !notif.read
                        ? "border-white/12 bg-white/[0.08]"
                        : "border-white/8 bg-white/[0.04]"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`mt-1 h-2.5 w-2.5 rounded-full ${
                          notif.read ? "bg-transparent" : "bg-red-500"
                        }`}
                      />
                      <div>
                        <p className="text-sm text-white">{notif.message}</p>
                        <p className="mt-1 text-xs text-white/60">
                          {formatTime(notif.timestamp)}
                        </p>
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
