export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 shadow-sm space-y-5">
        <h1 className="text-3xl font-bold text-slate-900">Terms & Conditions</h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          By placing an order on NovaCart, you agree to the following terms governing orders,
          Cash on Delivery payments, cancellations, and returns.
        </p>
        <div>
          <h2 className="text-lg font-semibold text-slate-900 mb-1">1. Orders & Cash on Delivery</h2>
          <p className="text-sm text-slate-600">
            All orders are fulfilled via Cash on Delivery (COD). Product stock is reserved upon order
            placement and restored automatically if an order is cancelled, rejected, or returned.
          </p>
        </div>
        <div>
          <h2 className="text-lg font-semibold text-slate-900 mb-1">2. Cancellations</h2>
          <p className="text-sm text-slate-600">
            Orders may be cancelled by the customer while in PENDING or CONFIRMED status. Once
            marked as SHIPPED, orders can no longer be cancelled.
          </p>
        </div>
        <div>
          <h2 className="text-lg font-semibold text-slate-900 mb-1">3. Returns</h2>
          <p className="text-sm text-slate-600">
            Delivered orders are eligible for a return request within 7 days of the delivery date.
          </p>
        </div>
      </div>
    </div>
  );
}
