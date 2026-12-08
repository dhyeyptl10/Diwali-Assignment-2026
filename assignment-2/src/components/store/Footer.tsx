import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <img src="/images/logo.svg" alt="NovaCart" className="w-8 h-8 rounded-lg" />
              <span className="text-base font-bold text-slate-900">NovaCart</span>
            </div>
            <p className="text-sm text-slate-500 leading-relaxed">
              Modern full-stack e-commerce storefront with Cash on Delivery checkout,
              order tracking, and admin operations.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 mb-3">
              Shop
            </h3>
            <ul className="space-y-2 text-sm text-slate-600">
              <li><Link href="/products" className="hover:text-indigo-600">All Products</Link></li>
              <li><Link href="/categories/electronics" className="hover:text-indigo-600">Electronics</Link></li>
              <li><Link href="/categories/fashion" className="hover:text-indigo-600">Fashion</Link></li>
              <li><Link href="/categories/home" className="hover:text-indigo-600">Home & Living</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 mb-3">
              Account
            </h3>
            <ul className="space-y-2 text-sm text-slate-600">
              <li><Link href="/cart" className="hover:text-indigo-600">Shopping Cart</Link></li>
              <li><Link href="/wishlist" className="hover:text-indigo-600">Wishlist</Link></li>
              <li><Link href="/orders" className="hover:text-indigo-600">My Orders</Link></li>
              <li><Link href="/account" className="hover:text-indigo-600">Profile</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 mb-3">
              Company
            </h3>
            <ul className="space-y-2 text-sm text-slate-600">
              <li><Link href="/about" className="hover:text-indigo-600">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-indigo-600">Contact</Link></li>
              <li><Link href="/terms" className="hover:text-indigo-600">Terms & Conditions</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-100 mt-8 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} NovaCart Commerce. Built with Next.js App Router & MongoDB.</p>
          <p>Cash on Delivery · 7-Day Easy Returns</p>
        </div>
      </div>
    </footer>
  );
}
