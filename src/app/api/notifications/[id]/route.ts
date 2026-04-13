import { NotificationDAO } from "@/app/lib/dao/NotificationDAO";
import { NextRequest, NextResponse } from "next/server";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");

    if (!id) return NextResponse.json({ success: false, error: "Notification id is required" }, { status: 400 });
    if (!userId) return NextResponse.json({ success: false, error: "User id is required" }, { status: 400 });

    const existing = await NotificationDAO.getById(id, userId);
    if (!existing) return NextResponse.json({ success: false, error: "Notification not found" }, { status: 404 });

    const notification = await NotificationDAO.markAsRead(id, userId);
    return NextResponse.json({ success: true, data: notification });
  } catch (error) {
    console.error("PATCH /api/notifications/[id] error:", error);
    return NextResponse.json({ success: false, error: "Failed to mark notification as read" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");

    if (!id) return NextResponse.json({ success: false, error: "Notification id is required" }, { status: 400 });
    if (!userId) return NextResponse.json({ success: false, error: "User id is required" }, { status: 400 });

    const notification = await NotificationDAO.delete(id, userId);
    return NextResponse.json({ success: true, data: notification });
  } catch (error) {
    console.error("DELETE /api/notifications/[id] error:", error);
    return NextResponse.json({ success: false, error: "Failed to delete notification" }, { status: 500 });
  }
}
