// lib/auth/session.ts
import { User } from "@prisma/client";
import { JWTService } from "./jwt";
import prisma from "../db/prisma";

export class SessionService {
  static async createSession(
    user: User,
    userAgent?: string,
    ipAddress?: string,
  ) {
    const refreshToken = JWTService.generateRefreshToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    const session = await prisma.session.create({
      data: {
        userId: user.id,
        token: refreshToken,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        userAgent,
        ipAddress,
      },
    });

    return { session, refreshToken };
  }

  static async revokeSession(sessionId: string) {
    await prisma.session.delete({ where: { id: sessionId } });
    return true;
  }

  static async revokeAllUserSessions(userId: string) {
    await prisma.session.deleteMany({ where: { userId } });
    return true;
  }

  static async validateSession(refreshToken: string) {
    const session = await prisma.session.findUnique({
      where: { token: refreshToken, id: "" },
    });
    if (!session || session.expiresAt < new Date()) return null;
    return session;
  }

  static async updateSessionToken(sessionId: string, newToken: string) {
    return await prisma.session.update({
      where: { id: sessionId },
      data: { token: newToken },
    });
  }
}
