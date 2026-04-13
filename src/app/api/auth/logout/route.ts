// app/api/auth/logout/route.ts
import { NextRequest, NextResponse } from "next/server";

import { z } from "zod";
import { AuthService } from "../../../lib/auth/auth.service";
import { AuthRequest, requireAuth } from "../../../lib/auth/middleware";

const authService = new AuthService();

const logoutSchema = z.object({
  sessionId: z.string().optional(), // If not provided, logout all sessions
});

export const POST = requireAuth(async (request: AuthRequest) => {
  try {
    const body = await request.json();
    const { sessionId } = logoutSchema.parse(body);
    const userId = request.user!.id;

    let success: boolean;

    if (sessionId) {
      success = await authService.logout(sessionId);
    } else {
      success = await authService.logoutAllSessions(userId);
    }

    return NextResponse.json({ success });
  } catch (error: any) {
    console.error("Logout error:", error);

    return NextResponse.json(
      { error: error.message || "Logout failed" },
      { status: 400 },
    );
  }
});
