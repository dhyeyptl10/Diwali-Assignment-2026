"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { productSchema, type ProductInput } from "@/lib/validations/product";
import { createProductAction, updateProductAction } from "@/actions/product.actions";
import type { IProductDTO } from "@/types";

interface AdminProductFormProps {
  initialProduct?: IProductDTO;
}

export default function AdminProductForm({ initialProduct }: AdminProductFormProps) {
  const isEdit = Boolean(initialProduct);
  const [serverError, setServerError] = useState<string | null>(null);
  const [imagesText, setImagesText] = useState(
    initialProduct?.images.join("\n") ||
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80"
  );
  const [variantsText, setVariantsText] = useState(
    initialProduct?.variants.join(", ") || "Standard"
  );

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ProductInput>({
    resolver: zodResolver(productSchema) as Resolver<ProductInput>,
    defaultValues: {
      name: initialProduct?.name || "",
      description: initialProduct?.description || "",
      price: initialProduct?.price ?? 99,
      stock: initialProduct?.stock ?? 10,
      category: initialProduct?.category || "electronics",
      subCategory: initialProduct?.subCategory || "mobile",
      brand: initialProduct?.brand || "",
      images: initialProduct?.images || [
        "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80",
      ],
      variants: initialProduct?.variants || ["Standard"],
      isActive: initialProduct?.isActive ?? true,
    },
  });

  const syncImages = (val: string) => {
    setImagesText(val);
    const list = val
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    setValue("images", list, { shouldValidate: true });
  };

  const syncVariants = (val: string) => {
    setVariantsText(val);
    const list = val
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    setValue("variants", list, { shouldValidate: true });
  };

  const onSubmit = async (data: ProductInput) => {
    setServerError(null);
    const action = initialProduct
      ? updateProductAction.bind(null, initialProduct._id)
      : createProductAction;

    const res = await action(data);
    if (res && !res.success) {
      setServerError(res.message);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-5 max-w-3xl"
    >
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            {isEdit ? "Edit Product" : "Add New Product"}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Changes automatically revalidate storefront listings and product pages.
          </p>
        </div>
        <Link
          href="/admin/products"
          className="text-xs font-semibold text-slate-600 hover:text-indigo-600"
        >
          ← Back to Products
        </Link>
      </div>

      {serverError && (
        <div role="alert" className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
          {serverError}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="prod-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Product Name
          </label>
          <input
            id="prod-name"
            {...register("name")}
            aria-describedby={errors.name ? "prod-name-err" : undefined}
            className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500"
          />
          {errors.name && (
            <p id="prod-name-err" role="alert" className="text-xs text-rose-600 mt-1">
              {errors.name.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="prod-brand" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Brand
          </label>
          <input
            id="prod-brand"
            {...register("brand")}
            aria-describedby={errors.brand ? "prod-brand-err" : undefined}
            className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500"
          />
          {errors.brand && (
            <p id="prod-brand-err" role="alert" className="text-xs text-rose-600 mt-1">
              {errors.brand.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="prod-desc" className="block text-xs font-semibold text-slate-700 mb-1.5">
          Description
        </label>
        <textarea
          id="prod-desc"
          rows={3}
          {...register("description")}
          aria-describedby={errors.description ? "prod-desc-err" : undefined}
          className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500"
        />
        {errors.description && (
          <p id="prod-desc-err" role="alert" className="text-xs text-rose-600 mt-1">
            {errors.description.message}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="prod-cat" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Category
          </label>
          <input
            id="prod-cat"
            {...register("category")}
            placeholder="electronics"
            className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500"
          />
          {errors.category && (
            <p role="alert" className="text-xs text-rose-600 mt-1">{errors.category.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="prod-subcat" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Subcategory
          </label>
          <input
            id="prod-subcat"
            {...register("subCategory")}
            placeholder="mobile"
            className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500"
          />
          {errors.subCategory && (
            <p role="alert" className="text-xs text-rose-600 mt-1">{errors.subCategory.message}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label htmlFor="prod-price" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Price ($)
          </label>
          <input
            id="prod-price"
            type="number"
            step="0.01"
            {...register("price", { valueAsNumber: true })}
            className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500"
          />
          {errors.price && (
            <p role="alert" className="text-xs text-rose-600 mt-1">{errors.price.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="prod-stock" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Stock
          </label>
          <input
            id="prod-stock"
            type="number"
            {...register("stock", { valueAsNumber: true })}
            className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500"
          />
          {errors.stock && (
            <p role="alert" className="text-xs text-rose-600 mt-1">{errors.stock.message}</p>
          )}
        </div>

        <div className="flex items-end pb-2">
          <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
            <input type="checkbox" {...register("isActive")} className="rounded border-slate-300" />
            Active on Storefront
          </label>
        </div>
      </div>

      <div>
        <label htmlFor="prod-variants" className="block text-xs font-semibold text-slate-700 mb-1.5">
          Variants (comma-separated)
        </label>
        <input
          id="prod-variants"
          value={variantsText}
          onChange={(e) => syncVariants(e.target.value)}
          placeholder="128GB / Black, 256GB / Silver"
          className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500"
        />
        {errors.variants && (
          <p role="alert" className="text-xs text-rose-600 mt-1">{errors.variants.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="prod-images" className="block text-xs font-semibold text-slate-700 mb-1.5">
          Image URLs (one per line)
        </label>
        <textarea
          id="prod-images"
          rows={3}
          value={imagesText}
          onChange={(e) => syncImages(e.target.value)}
          className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 font-mono text-xs"
        />
        {errors.images && (
          <p role="alert" className="text-xs text-rose-600 mt-1">{errors.images.message}</p>
        )}
      </div>

      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
        >
          {isSubmitting ? "Saving..." : isEdit ? "Save Changes" : "Create Product"}
        </button>
        <Link
          href="/admin/products"
          className="px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
