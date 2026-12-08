import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import { getProductById, updateProduct, softDeleteProduct } from "@/lib/services/product.service";
import { productSchema } from "@/lib/validations/product";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const product = await getProductById(id);
    if (!product) {
      return NextResponse.json({ message: "Product not found." }, { status: 404 });
    }
    return NextResponse.json({ product }, { status: 200 });
  } catch {
    return NextResponse.json({ message: "Failed to fetch product." }, { status: 500 });
  }
}

async function handleUpdate(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
  partial: boolean
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ message: "Authentication required." }, { status: 401 });
    }
    if (user.role !== "ADMIN") {
      return NextResponse.json({ message: "Admin access required." }, { status: 403 });
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ message: "Malformed JSON request body." }, { status: 400 });
    }

    const schema = partial ? productSchema.partial() : productSchema;
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          message: "Validation failed.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { id } = await context.params;
    const updated = await updateProduct(id, parsed.data);
    if (!updated) {
      return NextResponse.json({ message: "Product not found." }, { status: 404 });
    }
    return NextResponse.json({ product: updated }, { status: 200 });
  } catch {
    return NextResponse.json({ message: "Failed to update product." }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  return handleUpdate(req, context, false);
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  return handleUpdate(req, context, true);
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ message: "Authentication required." }, { status: 401 });
    }
    if (user.role !== "ADMIN") {
      return NextResponse.json({ message: "Admin access required." }, { status: 403 });
    }

    const { id } = await context.params;
    const deleted = await softDeleteProduct(id);
    if (!deleted) {
      return NextResponse.json({ message: "Product not found." }, { status: 404 });
    }
    return new NextResponse(null, { status: 204 });
  } catch {
    return NextResponse.json({ message: "Failed to delete product." }, { status: 500 });
  }
}
