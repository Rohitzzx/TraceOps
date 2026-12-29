import { useState } from "react";
import { Activity, Eye, EyeOff, Lock, Mail, ShieldCheck, UserPlus } from "lucide-react";
import api from "./api";

function Login({ onLogin, onShowSignUp }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { data } = await api.post("/auth/login", form);
      if (!data.token) throw new Error("Authentication token was not received.");

      localStorage.setItem("token", data.token);
      localStorage.setItem("email", data.email);
      localStorage.setItem("role", data.role);
      onLogin();
    } catch (err) {
      console.error("Login failed:", err);
      setError(
        err.response?.data?.message || err.message || "Invalid email or password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[color:var(--color-canvas)] px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[color:var(--color-brand)]/30 bg-[color:var(--color-brand)]/15">
            <Activity size={28} className="text-[color:var(--color-brand)]" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white">
            Trace<span className="text-[color:var(--color-brand)]">Ops</span>
          </h1>
          <p className="mt-2 text-sm text-[color:var(--color-muted)]">
            Application Monitoring & Incident Management
          </p>
        </div>

        <div className="surface p-7 shadow-2xl shadow-black/30">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-white">Welcome back</h2>
            <p className="mt-1 text-sm text-[color:var(--color-muted)]">
              Sign in to access your monitoring dashboard.
            </p>
          </div>

          <form onSubmit={submit} className="space-y-4">
            <Field label="Email address" icon={Mail}>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={onChange}
                placeholder="you@example.com"
                autoComplete="email"
                required
                className="input-base pl-11"
              />
            </Field>

            <Field label="Password" icon={Lock}>
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={form.password}
                onChange={onChange}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
                className="input-base pl-11 pr-11"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[color:var(--color-faint)] transition hover:text-[color:var(--color-ink)]"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </Field>

            {error && (
              <div className="rounded-lg border border-red-500/25 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-300">
                {error}
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full py-3">
              {loading ? "Signing in…" : "Sign In"}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-[color:var(--color-muted)]">
            Don't have an account?{" "}
            <button
              type="button"
              onClick={onShowSignUp}
              className="inline-flex items-center gap-1 font-semibold text-[color:var(--color-brand)] transition hover:text-[color:var(--color-brand-hover)]"
            >
              <UserPlus size={14} /> Sign Up
            </button>
          </p>

          <div className="mt-6 flex items-center justify-center gap-2 border-t border-[color:var(--color-line)] pt-5 text-xs text-[color:var(--color-faint)]">
            <ShieldCheck size={14} className="text-[color:var(--color-success)]" />
            Secure JWT authentication
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-[color:var(--color-faint)]">
          © {new Date().getFullYear()} TraceOps
        </p>
      </div>
    </div>
  );
}

function Field({ label, icon: Icon, children }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[color:var(--color-muted)]">
        {label}
      </label>
      <div className="relative">
        <Icon
          size={18}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[color:var(--color-faint)]"
        />
        {children}
      </div>
    </div>
  );
}

export default Login;