import prisma from "../db/prisma";
import { Notifications } from "@prisma/client";

export class NotificationDAO {
  static async create(data: { userId: string; message: string; read?: boolean; }): Promise<Notifications> {
    return prisma.notifications.create({
      data: {
        userId: data.userId,
        message: data.message,
        read: data.read ?? false,
      },
    });
  }

  static async getAllByUserId(userId: string): Promise<Notifications[]> {
    return prisma.notifications.findMany({
      where: { userId },
      orderBy: { timestamp: "desc" },
    });
  }

  static async markAsRead(id: string, userId: string): Promise<Notifications> {
    return prisma.notifications.update({
      where: { id },
      data: { read: true },
    });
  }

  static async markAllAsRead(userId: string): Promise<{ count: number }> {
    return prisma.notifications.updateMany({
      where: { userId, read: false },
      data: { read: true },
    });
  }

  static async delete(id: string, userId: string): Promise<Notifications> {
    const existing = await prisma.notifications.findFirst({ where: { id, userId } });
    if (!existing) throw new Error("Notification not found");
    return prisma.notifications.delete({ where: { id } });
  }

  static async getById(id: string, userId: string): Promise<Notifications | null> {
    return prisma.notifications.findFirst({ where: { id, userId } });
  }
}
