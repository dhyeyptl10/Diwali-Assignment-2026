"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { registerAction } from "@/actions/auth.actions";
import type { ActionResult } from "@/types";

export default function RegisterPage() {
  const [state, formAction, isPending] = useActionState<ActionResult | null, FormData>(
    registerAction,
    null
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  return (
    <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Create Account</h1>
        <p className="text-sm text-slate-500 mt-1">
          Join NovaCart to track orders, save your wishlist, and check out faster.
        </p>
      </div>

      {state?.message && (
        <div
          role="alert"
          className={`mb-4 p-3 rounded-xl text-xs font-medium border ${
            state.success
              ? "bg-emerald-50 border-emerald-200 text-emerald-700"
              : "bg-rose-50 border-rose-200 text-rose-700"
          }`}
        >
          {state.message}{" "}
          {state.success && (
            <Link href="/login" className="underline font-bold ml-1">
              Go to Login →
            </Link>
          )}
        </div>
      )}

      <form action={formAction} className="space-y-4">
        <div>
          <label htmlFor="reg-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Full Name
          </label>
          <input
            id="reg-name"
            name="name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-describedby={state?.fieldErrors?.name ? "reg-name-err" : undefined}
            placeholder="Alex Johnson"
            className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500"
          />
          {state?.fieldErrors?.name && (
            <p id="reg-name-err" role="alert" className="text-xs text-rose-600 mt-1">
              {state.fieldErrors.name[0]}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="reg-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Email Address
          </label>
          <input
            id="reg-email"
            name="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-describedby={state?.fieldErrors?.email ? "reg-email-err" : undefined}
            placeholder="you@example.com"
            className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500"
          />
          {state?.fieldErrors?.email && (
            <p id="reg-email-err" role="alert" className="text-xs text-rose-600 mt-1">
              {state.fieldErrors.email[0]}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="reg-pass" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Password
          </label>
          <input
            id="reg-pass"
            name="password"
            type="password"
            required
            aria-describedby={state?.fieldErrors?.password ? "reg-pass-err" : undefined}
            placeholder="At least 6 characters"
            className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500"
          />
          {state?.fieldErrors?.password && (
            <p id="reg-pass-err" role="alert" className="text-xs text-rose-600 mt-1">
              {state.fieldErrors.password[0]}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="reg-confirm" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Confirm Password
          </label>
          <input
            id="reg-confirm"
            name="confirmPassword"
            type="password"
            required
            aria-describedby={state?.fieldErrors?.confirmPassword ? "reg-confirm-err" : undefined}
            placeholder="Repeat password"
            className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500"
          />
          {state?.fieldErrors?.confirmPassword && (
            <p id="reg-confirm-err" role="alert" className="text-xs text-rose-600 mt-1">
              {state.fieldErrors.confirmPassword[0]}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full py-2.5 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 transition-colors"
        >
          {isPending ? "Creating account..." : "Create Account"}
        </button>
      </form>

      <p className="text-xs text-center text-slate-500 mt-6">
        Already have an account?{" "}
        <Link href="/login" className="text-indigo-600 font-semibold hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
