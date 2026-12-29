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
import PageHeader from "./components/PageHeader";

function Settings({ email, role, onLogout }) {
  const accountName = email?.split("@")[0] || "User";

  const accountDetails = [
    { label: "Email Address", value: email || "Not available", icon: Mail },
    { label: "Account Role", value: role === "ADMIN" ? "Administrator" : "Standard User", icon: ShieldCheck },
    { label: "Authentication", value: "JWT Authentication", icon: KeyRound },
  ];

  const securityItems = [
    { title: "JWT Authentication", description: "Your API requests are authenticated using a JWT token.", icon: Lock },
    { title: "Protected API Access", description: "Backend security controls access to protected resources.", icon: ShieldCheck },
    { title: "Session Management", description: "Your login session is maintained in this browser.", icon: Monitor },
  ];

  return (
    <div className="w-full min-w-0 space-y-6">
      <PageHeader
        eyebrow="Account"
        title="Account Settings"
        description="Manage your account and security information."
      />

      {/* Profile */}
      <section className="surface p-6">
        <div className="mb-5 flex items-center gap-2">
          <User size={17} className="text-[color:var(--color-brand)]" />
          <h3 className="font-semibold text-white">Profile Information</h3>
        </div>

        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-2xl font-bold text-white shadow-lg shadow-blue-500/20">
            {accountName.charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 className="text-lg font-semibold capitalize text-white">{accountName}</h3>
            <p className="mt-0.5 text-sm text-[color:var(--color-muted)]">{email}</p>
            <span className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300">
              <CheckCircle2 size={12} /> Account Active
            </span>
          </div>
        </div>
      </section>

      {/* Details */}
      <section className="surface p-6">
        <div className="mb-5">
          <h3 className="font-semibold text-white">Account Details</h3>
          <p className="mt-1 text-xs text-[color:var(--color-faint)]">
            Your current account information
          </p>
        </div>

        <div className="space-y-2">
          {accountDetails.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="flex flex-col gap-3 rounded-xl border border-[color:var(--color-line)] bg-white/[0.02] p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-[color:var(--color-brand)]/10 p-2 text-[color:var(--color-brand)]">
                    <Icon size={16} />
                  </div>
                  <span className="text-sm text-[color:var(--color-muted)]">{item.label}</span>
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
      <section className="surface p-6">
        <div className="mb-5">
          <div className="flex items-center gap-2">
            <ShieldCheck size={17} className="text-[color:var(--color-success)]" />
            <h3 className="font-semibold text-white">Security & Session</h3>
          </div>
          <p className="mt-1 text-xs text-[color:var(--color-faint)]">
            Information about your current authentication
          </p>
        </div>

        <div className="space-y-2.5">
          {securityItems.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex gap-3 rounded-xl border border-[color:var(--color-line)] bg-white/[0.02] p-4"
              >
                <div className="h-fit rounded-lg bg-emerald-500/10 p-2 text-emerald-400">
                  <Icon size={16} />
                </div>
                <div className="flex-1">
                  <h4 className="text-sm font-semibold text-slate-200">{item.title}</h4>
                  <p className="mt-1 text-xs leading-5 text-[color:var(--color-faint)]">
                    {item.description}
                  </p>
                </div>
                <CheckCircle2 size={16} className="shrink-0 text-emerald-400" />
              </div>
            );
          })}
        </div>
      </section>

      {/* Session */}
      <section className="rounded-2xl border border-[color:var(--color-brand)]/20 bg-[color:var(--color-brand)]/[0.05] p-5">
        <div className="flex items-start gap-3">
          <Clock size={18} className="mt-0.5 text-[color:var(--color-brand)]" />
          <div>
            <h3 className="text-sm font-semibold text-white">Current Browser Session</h3>
            <p className="mt-1 text-xs leading-5 text-[color:var(--color-muted)]">
              You are currently signed in to TraceOps on this browser. Your session ends
              when you log out or when your authentication token expires.
            </p>
          </div>
        </div>
      </section>

      {/* Logout */}
      <section className="rounded-2xl border border-red-500/20 bg-red-500/[0.04] p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-semibold text-white">Sign Out</h3>
            <p className="mt-1 text-sm text-[color:var(--color-muted)]">
              Sign out of your current TraceOps account.
            </p>
          </div>
          <button
            onClick={onLogout}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-500/25 bg-red-500/10 px-5 py-2.5 text-sm font-semibold text-red-300 transition hover:bg-red-500/20"
          >
            <LogOut size={15} /> Logout
          </button>
        </div>
      </section>
    </div>
  );
}

export default Settings;