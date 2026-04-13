// app/api/auth/profile/route.ts
import { NextRequest, NextResponse } from "next/server";
import { AuthService } from "../../../lib/auth/auth.service";
import { AuthRequest, requireAuth } from "../../../lib/auth/middleware";

const authService = new AuthService();

export const GET = requireAuth(async (request: AuthRequest) => {
  try {
    const userId = request.user!.id;
    const user = await authService.getCurrentUser(userId);

    return NextResponse.json({ user });
  } catch (error: any) {
    console.error("Profile fetch error:", error);

    return NextResponse.json(
      { error: error.message || "Failed to fetch profile" },
      { status: 400 },
    );
  }
});

export const PUT = requireAuth(async (request: AuthRequest) => {
  try {
    const userId = request.user!.id;
    const updates = await request.json();

    const user = await authService.updateProfile(userId, updates);

    return NextResponse.json({ user });
  } catch (error: any) {
    console.error("Profile update error:", error);

    return NextResponse.json(
      { error: error.message || "Failed to update profile" },
      { status: 400 },
    );
  }
});
