import { connectToDatabase } from "@/lib/mongodb";
import Product, { IProduct } from "@/models/Product";
import type { IProductDTO } from "@/types";
import type { ProductInput } from "@/lib/validations/product";
import mongoose from "mongoose";

export function serializeProduct(doc: IProduct | Record<string, unknown>): IProductDTO {
  const obj = doc as unknown as Record<string, unknown>;
  return {
    _id: String(obj._id),
    name: String(obj.name),
    description: String(obj.description),
    price: Number(obj.price),
    stock: Number(obj.stock),
    category: String(obj.category),
    subCategory: String(obj.subCategory),
    brand: String(obj.brand),
    images: Array.isArray(obj.images) ? obj.images.map(String) : [],
    variants: Array.isArray(obj.variants) ? obj.variants.map(String) : ["Standard"],
    rating: Number(obj.rating ?? 0),
    numReviews: Number(obj.numReviews ?? 0),
    isActive: Boolean(obj.isActive ?? true),
    createdAt: obj.createdAt ? new Date(obj.createdAt as string).toISOString() : new Date().toISOString(),
    updatedAt: obj.updatedAt ? new Date(obj.updatedAt as string).toISOString() : new Date().toISOString(),
  };
}

export interface ProductQueryParams {
  search?: string;
  category?: string;
  subCategory?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  page?: number;
  limit?: number;
  includeInactive?: boolean;
}

export async function listProducts(params: ProductQueryParams = {}) {
  await connectToDatabase();

  const {
    search,
    category,
    subCategory,
    brand,
    minPrice,
    maxPrice,
    sort = "newest",
    page = 1,
    limit = 12,
    includeInactive = false,
  } = params;

  const filter: Record<string, unknown> = {};
  if (!includeInactive) {
    filter.isActive = true;
  }
  if (category) {
    filter.category = new RegExp(`^${category.trim()}$`, "i");
  }
  if (subCategory) {
    filter.subCategory = new RegExp(`^${subCategory.trim()}$`, "i");
  }
  if (brand) {
    filter.brand = new RegExp(`^${brand.trim()}$`, "i");
  }
  if (minPrice !== undefined || maxPrice !== undefined) {
    const priceFilter: Record<string, number> = {};
    if (minPrice !== undefined && !Number.isNaN(minPrice)) priceFilter.$gte = minPrice;
    if (maxPrice !== undefined && !Number.isNaN(maxPrice)) priceFilter.$lte = maxPrice;
    if (Object.keys(priceFilter).length > 0) filter.price = priceFilter;
  }
  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), "i");
    filter.$or = [
      { name: regex },
      { description: regex },
      { brand: regex },
      { category: regex },
      { subCategory: regex },
    ];
  }

  let sortObj: Record<string, 1 | -1> = { createdAt: -1 };
  if (sort === "price_asc") sortObj = { price: 1 };
  else if (sort === "price_desc") sortObj = { price: -1 };
  else if (sort === "rating") sortObj = { rating: -1, numReviews: -1 };
  else if (sort === "newest") sortObj = { createdAt: -1 };

  const safePage = Math.max(1, page);
  const safeLimit = Math.min(50, Math.max(1, limit));
  const skip = (safePage - 1) * safeLimit;

  const [docs, total] = await Promise.all([
    Product.find(filter).sort(sortObj).skip(skip).limit(safeLimit).lean(),
    Product.countDocuments(filter),
  ]);

  return {
    products: docs.map((d) => serializeProduct(d)),
    total,
    page: safePage,
    totalPages: Math.max(1, Math.ceil(total / safeLimit)),
  };
}

export async function getProductById(id: string, includeInactive = false): Promise<IProductDTO | null> {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  await connectToDatabase();
  const filter: Record<string, unknown> = { _id: id };
  if (!includeInactive) filter.isActive = true;
  const doc = await Product.findOne(filter).lean();
  return doc ? serializeProduct(doc) : null;
}

export async function getRelatedProducts(product: IProductDTO, limit = 4): Promise<IProductDTO[]> {
  await connectToDatabase();
  const docs = await Product.find({
    _id: { $ne: product._id },
    category: product.category,
    isActive: true,
  })
    .limit(limit)
    .lean();
  return docs.map((d) => serializeProduct(d));
}

export async function getFilterFacets() {
  await connectToDatabase();
  const activeProducts = await Product.find({ isActive: true })
    .select("category subCategory brand")
    .lean();

  const categoryMap = new Map<string, Set<string>>();
  const brandSet = new Set<string>();

  for (const p of activeProducts) {
    if (!categoryMap.has(p.category)) {
      categoryMap.set(p.category, new Set());
    }
    categoryMap.get(p.category)!.add(p.subCategory);
    brandSet.add(p.brand);
  }

  return {
    categories: Array.from(categoryMap.entries()).map(([name, subs]) => ({
      name,
      subCategories: Array.from(subs).sort(),
    })),
    brands: Array.from(brandSet).sort(),
  };
}

export async function createProduct(input: ProductInput): Promise<IProductDTO> {
  await connectToDatabase();
  const doc = await Product.create(input);
  return serializeProduct(doc);
}

export async function updateProduct(
  id: string,
  input: Partial<ProductInput>
): Promise<IProductDTO | null> {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  await connectToDatabase();
  const doc = await Product.findByIdAndUpdate(id, input, { new: true, runValidators: true }).lean();
  return doc ? serializeProduct(doc) : null;
}

export async function softDeleteProduct(id: string): Promise<IProductDTO | null> {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  await connectToDatabase();
  const doc = await Product.findByIdAndUpdate(id, { isActive: false }, { new: true }).lean();
  return doc ? serializeProduct(doc) : null;
}
