import { notFound } from "next/navigation";
import { getProductById } from "@/lib/services/product.service";
import AdminProductForm from "@/components/admin/AdminProductForm";

export const dynamic = "force-dynamic";

export default async function AdminEditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductById(id, true);
  if (!product) notFound();

  return <AdminProductForm initialProduct={product} />;
}
