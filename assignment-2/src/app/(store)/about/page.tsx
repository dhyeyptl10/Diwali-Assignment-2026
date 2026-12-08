export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 shadow-sm">
        <h1 className="text-3xl font-bold text-slate-900 mb-4">About NovaCart</h1>
        <p className="text-slate-600 leading-relaxed mb-4">
          NovaCart is a modern full-stack e-commerce platform built with Next.js App Router,
          TypeScript, Tailwind CSS, MongoDB, Auth.js, and Zustand.
        </p>
        <p className="text-slate-600 leading-relaxed mb-6">
          Our mission is to provide a seamless shopping experience with transparent Cash on Delivery
          checkout, real-time inventory validation, verified buyer reviews, and a 7-day return policy.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-slate-100">
          <div>
            <div className="text-2xl font-bold text-indigo-600">100%</div>
            <div className="text-xs text-slate-500 mt-1">Verified Buyer Reviews</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-indigo-600">7 Days</div>
            <div className="text-xs text-slate-500 mt-1">Hassle-Free Returns</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-indigo-600">COD</div>
            <div className="text-xs text-slate-500 mt-1">Cash on Delivery</div>
          </div>
        </div>
      </div>
    </div>
  );
}
