"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Truck, ShieldCheck } from "lucide-react";
import { checkoutSchema, type CheckoutInput } from "@/lib/validations/order";
import { placeOrderAction } from "@/actions/order.actions";
import { useCartStore } from "@/lib/stores/cart.store";

export default function CheckoutPage() {
  const items = useCartStore((s) => s.items);
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutInput>({
    resolver: zodResolver(checkoutSchema),
  });

  if (!hasHydrated) {
    return <div className="h-64 bg-white rounded-2xl border border-slate-200 animate-pulse" />;
  }

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const shippingFee = subtotal === 0 ? 0 : subtotal >= 100 ? 0 : 10;
  const total = subtotal + shippingFee;

  const onSubmit = async (data: CheckoutInput) => {
    setServerError(null);
    const res = await placeOrderAction(data);
    if (res && !res.success) {
      setServerError(res.message);
    }
  };

  if (items.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center shadow-sm">
        <h1 className="text-xl font-bold text-slate-900 mb-2">Your cart is empty</h1>
        <p className="text-sm text-slate-500 mb-5">
          Add items to your cart before proceeding to checkout.
        </p>
        <Link
          href="/products"
          className="inline-block px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700"
        >
          Shop Products
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-5"
      >
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Checkout</h1>
          <p className="text-sm text-slate-500 mt-1">
            Enter your shipping address. Payment is Cash on Delivery (COD).
          </p>
        </div>

        {serverError && (
          <div
            role="alert"
            className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700"
          >
            {serverError}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="fullName" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Full Name
            </label>
            <input
              id="fullName"
              {...register("fullName")}
              aria-describedby={errors.fullName ? "fullName-err" : undefined}
              placeholder="Alex Johnson"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500"
            />
            {errors.fullName && (
              <p id="fullName-err" role="alert" className="text-xs text-rose-600 mt-1">
                {errors.fullName.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="phone" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Phone Number
            </label>
            <input
              id="phone"
              {...register("phone")}
              aria-describedby={errors.phone ? "phone-err" : undefined}
              placeholder="+1 555-0100"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500"
            />
            {errors.phone && (
              <p id="phone-err" role="alert" className="text-xs text-rose-600 mt-1">
                {errors.phone.message}
              </p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="addressLine" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Street Address
          </label>
          <input
            id="addressLine"
            {...register("addressLine")}
            aria-describedby={errors.addressLine ? "addressLine-err" : undefined}
            placeholder="123 Market St, Apt 4B"
            className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500"
          />
          {errors.addressLine && (
            <p id="addressLine-err" role="alert" className="text-xs text-rose-600 mt-1">
              {errors.addressLine.message}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="city" className="block text-xs font-semibold text-slate-700 mb-1.5">
              City
            </label>
            <input
              id="city"
              {...register("city")}
              aria-describedby={errors.city ? "city-err" : undefined}
              placeholder="Bengaluru"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500"
            />
            {errors.city && (
              <p id="city-err" role="alert" className="text-xs text-rose-600 mt-1">
                {errors.city.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="state" className="block text-xs font-semibold text-slate-700 mb-1.5">
              State
            </label>
            <input
              id="state"
              {...register("state")}
              aria-describedby={errors.state ? "state-err" : undefined}
              placeholder="Karnataka"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500"
            />
            {errors.state && (
              <p id="state-err" role="alert" className="text-xs text-rose-600 mt-1">
                {errors.state.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="pincode" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Postal / PIN Code
            </label>
            <input
              id="pincode"
              {...register("pincode")}
              aria-describedby={errors.pincode ? "pincode-err" : undefined}
              placeholder="560001"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500"
            />
            {errors.pincode && (
              <p id="pincode-err" role="alert" className="text-xs text-rose-600 mt-1">
                {errors.pincode.message}
              </p>
            )}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-indigo-50/70 border border-indigo-100 flex items-center gap-3">
          <ShieldCheck className="w-5 h-5 text-indigo-600 shrink-0" />
          <div className="text-xs text-slate-700">
            <strong className="text-slate-900">Payment Method: Cash on Delivery (COD)</strong>
            <div>Pay in cash when your order is delivered to your address.</div>
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-3 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 transition-colors"
        >
          {isSubmitting ? "Placing Order..." : `Place Order ($${total.toFixed(2)})`}
        </button>
      </form>

      {/* Order Summary */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2 font-bold text-slate-900">
          <Truck className="w-4 h-4 text-indigo-600" />
          Order Summary
        </div>

        <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
          {items.map((item) => (
            <div key={`${item.productId}-${item.variant}`} className="py-3 flex justify-between gap-3 text-sm">
              <div className="min-w-0">
                <p className="font-medium text-slate-900 truncate">{item.name}</p>
                <p className="text-xs text-slate-500">
                  {item.variant} × {item.quantity}
                </p>
              </div>
              <span className="font-semibold text-slate-900 shrink-0">
                ${(item.price * item.quantity).toFixed(2)}
              </span>
            </div>
          ))}
        </div>

        <div className="border-t border-slate-100 pt-3 space-y-2 text-sm">
          <div className="flex justify-between text-slate-600">
            <span>Subtotal</span>
            <span className="font-semibold text-slate-900">${subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Shipping</span>
            <span className="font-semibold text-slate-900">
              {shippingFee === 0 ? "Free" : `$${shippingFee.toFixed(2)}`}
            </span>
          </div>
          <div className="flex justify-between text-base font-bold text-slate-900 pt-2 border-t border-slate-100">
            <span>Total</span>
            <span>${total.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
