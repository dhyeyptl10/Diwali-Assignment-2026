import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-[#fafbfc] border-t border-slate-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <img src="/images/logo.svg" alt="NovaCart" className="w-8 h-8 rounded-lg" />
              <span className="text-base font-black tracking-tight text-slate-900">
                NOVA<span className="text-[#ff3f6c]">CART</span>
              </span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Your destination for curated fashion, flagship electronics, and modern
              lifestyle essentials with Cash on Delivery & 7-day easy returns.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-3">
              Online Shopping
            </h3>
            <ul className="space-y-2 text-xs text-slate-600">
              <li><Link href="/categories/fashion" className="hover:text-[#ff3f6c]">Fashion</Link></li>
              <li><Link href="/categories/electronics" className="hover:text-[#ff3f6c]">Electronics</Link></li>
              <li><Link href="/categories/accessories" className="hover:text-[#ff3f6c]">Accessories</Link></li>
              <li><Link href="/categories/home" className="hover:text-[#ff3f6c]">Home & Living</Link></li>
              <li><Link href="/products" className="hover:text-[#ff3f6c]">All Products</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-3">
              Customer Policies
            </h3>
            <ul className="space-y-2 text-xs text-slate-600">
              <li><Link href="/orders" className="hover:text-[#ff3f6c]">Track Orders</Link></li>
              <li><Link href="/wishlist" className="hover:text-[#ff3f6c]">Saved Wishlist</Link></li>
              <li><Link href="/cart" className="hover:text-[#ff3f6c]">Shopping Bag</Link></li>
              <li><Link href="/terms" className="hover:text-[#ff3f6c]">Terms & Conditions</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-3">
              About NovaCart
            </h3>
            <ul className="space-y-2 text-xs text-slate-600">
              <li><Link href="/about" className="hover:text-[#ff3f6c]">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-[#ff3f6c]">Contact Support</Link></li>
              <li className="pt-2 text-[11px] font-semibold text-slate-700">
                100% ORIGINAL PRODUCTS · COD AVAILABLE
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-200 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} www.novacart.com. All rights reserved.</p>
          <p>In case of any concern, <Link href="/contact" className="text-[#ff3f6c] font-semibold">Contact Us</Link></p>
        </div>
      </div>
    </footer>
  );
}
