import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import { getAdminOrders, getUserOrders } from "@/lib/services/order.service";

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ message: "Authentication required." }, { status: 401 });
    }

    const sp = req.nextUrl.searchParams;
    if (user.role === "ADMIN") {
      const result = await getAdminOrders({
        status: sp.get("status") || "ALL",
        search: sp.get("search") || "",
        page: sp.get("page") ? Number(sp.get("page")) : 1,
        limit: sp.get("limit") ? Number(sp.get("limit")) : 20,
      });
      return NextResponse.json(result, { status: 200 });
    }

    const orders = await getUserOrders(user.id, sp.get("status") || undefined);
    return NextResponse.json({ orders }, { status: 200 });
  } catch {
    return NextResponse.json({ message: "Failed to fetch orders." }, { status: 500 });
  }
}
