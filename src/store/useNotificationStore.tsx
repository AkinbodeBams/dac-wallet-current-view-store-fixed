// src/store/useNotificationStore.ts
import { create } from "zustand";

export type NotificationType = "success" | "warning" | "error";

interface Notification {
  id: number;
  type: NotificationType;
  message: string;
}

interface NotificationState {
  notifications: Notification[];
  showNotification: (notification: {
    type: NotificationType;
    message: string;
  }) => void;
  dismissNotification: (id: number) => void;
  dismissAllNotifications: () => void;
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
  notifications: [],

  showNotification: ({ type, message }) => {
    const id = Date.now();

    set((state) => ({
      notifications: [...state.notifications, { id, type, message }],
    }));

    // Auto-dismiss after 5 seconds
    setTimeout(() => {
      get().dismissNotification(id);
    }, 5000);
  },

  dismissNotification: (id: number) => {
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    }));
  },

  dismissAllNotifications: () => {
    set({ notifications: [] });
  },
}));
