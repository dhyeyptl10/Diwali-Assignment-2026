export default function ContactPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 shadow-sm">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Contact Us</h1>
        <p className="text-slate-500 text-sm mb-8">
          Have a question about an order, delivery, or return? Reach out to our support team.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <h2 className="text-sm font-semibold text-slate-900 mb-1">Customer Support</h2>
            <p className="text-sm text-slate-600">support@novacart.com</p>
            <p className="text-xs text-slate-400 mt-1">Mon–Sat, 9:00 AM – 6:00 PM</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <h2 className="text-sm font-semibold text-slate-900 mb-1">Headquarters</h2>
            <p className="text-sm text-slate-600">120 Commerce Way, Suite 400</p>
            <p className="text-xs text-slate-400 mt-1">Bengaluru, KA 560001</p>
          </div>
        </div>
      </div>
    </div>
  );
}
