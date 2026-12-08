import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import {
  getUserCartItems,
  mergeGuestCartWithUserCart,
  replaceUserCart,
} from "@/lib/services/cart.service";
import { cartSyncSchema } from "@/lib/validations/review";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ message: "Authentication required." }, { status: 401 });
    }
    const items = await getUserCartItems(user.id);
    return NextResponse.json({ items }, { status: 200 });
  } catch {
    return NextResponse.json({ message: "Failed to fetch cart." }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ message: "Authentication required." }, { status: 401 });
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ message: "Malformed JSON request body." }, { status: 400 });
    }

    const parsed = cartSyncSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          message: "Invalid cart items.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const merge = req.nextUrl.searchParams.get("merge") === "true";
    const items = merge
      ? await mergeGuestCartWithUserCart(user.id, parsed.data.items)
      : await replaceUserCart(user.id, parsed.data.items);

    return NextResponse.json({ items }, { status: 200 });
  } catch {
    return NextResponse.json({ message: "Failed to sync cart." }, { status: 500 });
  }
}
