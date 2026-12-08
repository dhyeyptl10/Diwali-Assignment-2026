import { requireUser } from "@/lib/auth-helpers";

export default async function AccountProfilePage() {
  const user = await requireUser("/account");

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
      <h1 className="text-2xl font-bold text-slate-900 mb-1">My Profile</h1>
      <p className="text-sm text-slate-500 mb-6">Your account details</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
            Full Name
          </p>
          <p className="text-sm font-semibold text-slate-900">{user.name}</p>
        </div>
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
            Email Address
          </p>
          <p className="text-sm font-semibold text-slate-900">{user.email}</p>
        </div>
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
            Role
          </p>
          <p className="text-sm font-semibold text-indigo-600">{user.role}</p>
        </div>
      </div>
    </div>
  );
}
