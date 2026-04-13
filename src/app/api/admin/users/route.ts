import envStore from "@/app/envStore/store";

import { NextRequest, NextResponse } from "next/server";
import { getUsers, updateUser } from "../../../lib/dao/usersDao";

export async function GET() {
  try {
    const data = await getUsers();
    return NextResponse.json({ data });
  } catch (error) {
    return new NextResponse("Error", { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const body = await request.json();

  try {
    const user = await updateUser(body.id, body);

    return NextResponse.json({ data: user });
  } catch (error) {
    console.error(error);
  }

  return new NextResponse("Error", { status: 500 });
}
