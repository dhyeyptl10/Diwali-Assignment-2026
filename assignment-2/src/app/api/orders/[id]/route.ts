import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import { getOrderById } from "@/lib/services/order.service";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ message: "Authentication required." }, { status: 401 });
    }

    const { id } = await context.params;
    const order = await getOrderById(id, user.role === "ADMIN");
    if (!order) {
      return NextResponse.json({ message: "Order not found." }, { status: 404 });
    }

    const ownerId = typeof order.user === "string" ? order.user : order.user._id;
    if (user.role !== "ADMIN" && ownerId !== user.id) {
      return NextResponse.json({ message: "Forbidden." }, { status: 403 });
    }

    return NextResponse.json({ order }, { status: 200 });
  } catch {
    return NextResponse.json({ message: "Failed to fetch order." }, { status: 500 });
  }
}
