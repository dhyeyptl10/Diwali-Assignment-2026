import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import { getAdminStats } from "@/lib/services/stats.service";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ message: "Authentication required." }, { status: 401 });
    }
    if (user.role !== "ADMIN") {
      return NextResponse.json({ message: "Admin access required." }, { status: 403 });
    }

    const stats = await getAdminStats();
    return NextResponse.json(stats, { status: 200 });
  } catch {
    return NextResponse.json({ message: "Failed to compute admin stats." }, { status: 500 });
  }
}
