import { NotificationDAO } from "@/app/lib/dao/NotificationDAO";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");
    if (!userId) {
      return NextResponse.json({ success: false, error: "User id is required" }, { status: 400 });
    }

    const notifications = await NotificationDAO.getAllByUserId(userId);
    return NextResponse.json({ success: true, data: notifications });
  } catch (error) {
    console.error("GET /api/notifications error:", error);
    return NextResponse.json({ success: false, error: "Failed to load notifications" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const userId = String(body?.userId || "").trim();
    const message = String(body?.message || "").trim();
    const read = Boolean(body?.read ?? false);

    if (!userId) {
      return NextResponse.json({ success: false, error: "User id is required" }, { status: 400 });
    }
    if (!message) {
      return NextResponse.json({ success: false, error: "Message is required" }, { status: 400 });
    }

    const notification = await NotificationDAO.create({ userId, message, read });
    return NextResponse.json({ success: true, data: notification });
  } catch (error) {
    console.error("POST /api/notifications error:", error);
    return NextResponse.json({ success: false, error: "Failed to create notification" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");
    if (!userId) {
      return NextResponse.json({ success: false, error: "User id is required" }, { status: 400 });
    }

    const result = await NotificationDAO.markAllAsRead(userId);
    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    console.error("PATCH /api/notifications error:", error);
    return NextResponse.json({ success: false, error: "Failed to mark notifications as read" }, { status: 500 });
  }
}
