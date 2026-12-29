import { useState } from "react";
import {
  Activity,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  UserPlus,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import api from "./api";

function SignUp({ onRegister, onShowLogin }) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) =>
    setFormData((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      const { data } = await api.post("/auth/register", {
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
      });

      if (!data.token || !data.email || !data.role) {
        throw new Error("Registration succeeded, but login details were not returned.");
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("email", data.email);
      localStorage.setItem("role", data.role);
      setSuccess("Account created successfully!");

      if (onRegister) onRegister();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          err.message ||
          "Registration failed. Please try again."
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
            Create your account and start monitoring.
          </p>
        </div>

        <div className="surface p-7 shadow-2xl shadow-black/30">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-white">Create Account</h2>
            <p className="mt-1 text-sm text-[color:var(--color-muted)]">
              Enter your details to get started.
            </p>
          </div>

          {error && (
            <div className="mb-5 rounded-lg border border-red-500/25 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-300">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-5 flex items-center gap-2 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2.5 text-sm text-emerald-300">
              <CheckCircle2 size={16} />
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Field label="Full Name" icon={User}>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                required
                className="input-base pl-11"
              />
            </Field>

            <Field label="Email Address" icon={Mail}>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                required
                className="input-base pl-11"
              />
            </Field>

            <Field label="Password" icon={Lock}>
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Create a password"
                required
                className="input-base pl-11 pr-11"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[color:var(--color-faint)] hover:text-[color:var(--color-ink)]"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </Field>

            <Field label="Confirm Password" icon={Lock}>
              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm your password"
                required
                className="input-base pl-11 pr-11"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[color:var(--color-faint)] hover:text-[color:var(--color-ink)]"
                aria-label={showConfirmPassword ? "Hide password" : "Show password"}
              >
                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </Field>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3">
              {loading ? (
                "Creating Account…"
              ) : (
                <>
                  <UserPlus size={17} /> Create Account <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <p className="mt-5 border-t border-[color:var(--color-line)] pt-5 text-center text-sm text-[color:var(--color-muted)]">
            Already have an account?{" "}
            <button
              type="button"
              onClick={onShowLogin}
              className="font-semibold text-[color:var(--color-brand)] transition hover:text-[color:var(--color-brand-hover)]"
            >
              Sign In
            </button>
          </p>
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

export default SignUp;