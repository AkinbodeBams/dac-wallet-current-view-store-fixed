// app/api/auth/refresh/route.ts
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { AuthService } from "../../../lib/auth/auth.service";

const authService = new AuthService();

const refreshSchema = z.object({
  refreshToken: z.string(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate input
    const { refreshToken } = refreshSchema.parse(body);

    // Refresh tokens
    const tokens = await authService.refreshToken(refreshToken);

    return NextResponse.json(tokens);
  } catch (error: any) {
    console.error("Token refresh error:", error);

    return NextResponse.json(
      { error: error.message || "Token refresh failed" },
      { status: 401 },
    );
  }
}
