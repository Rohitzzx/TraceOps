
import {
  User,
  Mail,
  ShieldCheck,
  KeyRound,
  Monitor,
  Clock,
  LogOut,
  CheckCircle2,
  Lock,
  Activity,
} from "lucide-react";

function Settings({ email, role, onLogout }) {
  const accountName = email?.split("@")[0] || "User";

  const accountDetails = [
    {
      label: "Email Address",
      value: email || "Not available",
      icon: Mail,
    },
    {
      label: "Account Role",
      value: role === "ADMIN" ? "Administrator" : "Standard User",
      icon: ShieldCheck,
    },
    {
      label: "Authentication",
      value: "JWT Authentication",
      icon: KeyRound,
    },
  ];

  const securityItems = [
    {
      title: "JWT Authentication",
      description: "Your API requests are authenticated using a JWT token.",
      icon: Lock,
    },
    {
      title: "Protected API Access",
      description: "Backend security controls access to protected resources.",
      icon: ShieldCheck,
    },
    {
      title: "Session Management",
      description: "Your login session is maintained in this browser.",
      icon: Monitor,
    },
  ];

  return (
    <div className="space-y-7">
      {/* Page introduction */}
      <section>
        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-blue-400/20 bg-blue-500/10 p-3">
            <Activity size={22} className="text-blue-400" />
          </div>

          <div>
            <h2 className="text-xl font-bold text-white">
              Account Settings
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Manage your account and security information.
            </p>
          </div>
        </div>
      </section>

      {/* Profile */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#111C30]/80 p-6">
        <div className="mb-6 flex items-center gap-2">
          <User size={19} className="text-blue-400" />
          <h3 className="font-semibold text-white">
            Profile Information
          </h3>
        </div>

        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-2xl font-bold text-white shadow-lg shadow-blue-500/20">
            {accountName.charAt(0).toUpperCase()}
          </div>

          <div>
            <h3 className="text-lg font-semibold capitalize text-white">
              {accountName}
            </h3>

            <p className="mt-1 text-sm text-slate-400">
              {email}
            </p>

            <span className="mt-3 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400">
              <CheckCircle2 size={13} />
              Account Active
            </span>
          </div>
        </div>
      </section>

      {/* Account details */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#111C30]/80 p-6">
        <div className="mb-6">
          <h3 className="font-semibold text-white">
            Account Details
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Your current account information.
          </p>
        </div>

        <div className="space-y-3">
          {accountDetails.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="flex flex-col gap-3 rounded-xl border border-white/[0.06] bg-white/[0.025] p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-blue-500/10 p-2.5">
                    <Icon size={18} className="text-blue-400" />
                  </div>

                  <span className="text-sm text-slate-400">
                    {item.label}
                  </span>
                </div>

                <span className="break-all text-sm font-medium text-slate-200 sm:text-right">
                  {item.value}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Security */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#111C30]/80 p-6">
        <div className="mb-6">
          <div className="flex items-center gap-2">
            <ShieldCheck size={19} className="text-emerald-400" />
            <h3 className="font-semibold text-white">
              Security & Session
            </h3>
          </div>

          <p className="mt-1 text-xs text-slate-500">
            Information about your current authentication.
          </p>
        </div>

        <div className="space-y-4">
          {securityItems.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="flex gap-4 rounded-xl border border-white/[0.06] bg-white/[0.025] p-4"
              >
                <div className="h-fit rounded-lg bg-emerald-500/10 p-2.5">
                  <Icon size={18} className="text-emerald-400" />
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-slate-200">
                    {item.title}
                  </h4>

                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    {item.description}
                  </p>
                </div>

                <CheckCircle2
                  size={17}
                  className="ml-auto shrink-0 text-emerald-400"
                />
              </div>
            );
          })}
        </div>
      </section>

      {/* Session information */}
      <section className="rounded-2xl border border-blue-400/15 bg-blue-500/[0.05] p-5">
        <div className="flex items-start gap-3">
          <Clock size={20} className="mt-0.5 text-blue-400" />

          <div>
            <h3 className="text-sm font-semibold text-white">
              Current Browser Session
            </h3>

            <p className="mt-1 text-xs leading-5 text-slate-400">
              You are currently signed in to TraceOps on this browser.
              Your session ends when you log out or when your authentication
              token expires.
            </p>
          </div>
        </div>
      </section>

      {/* Logout */}
      <section className="rounded-2xl border border-red-500/15 bg-red-500/[0.04] p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-semibold text-white">
              Sign Out
            </h3>

            <p className="mt-1 text-sm text-slate-400">
              Sign out of your current TraceOps account.
            </p>
          </div>

          <button
            onClick={onLogout}
            className="flex items-center justify-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-5 py-3 text-sm font-semibold text-red-400 transition hover:bg-red-500/20"
          >
            <LogOut size={17} />
            Logout
          </button>
        </div>
      </section>
    </div>
  );
}

export default Settings;
