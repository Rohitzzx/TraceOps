import { useEffect, useState } from "react";
import {
  Activity,
  CheckCircle2,
  XCircle,
  Clock,
  Gauge,
  TrendingUp,
  RefreshCw,
  AlertTriangle,
  BarChart3,
} from "lucide-react";
import api from "./api";
import PageHeader from "./components/PageHeader";

function UptimeReports({ services = [] }) {
  const [selectedServiceId, setSelectedServiceId] = useState("");
  const [period, setPeriod] = useState("24H");
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (services.length > 0 && !selectedServiceId) {
      setSelectedServiceId(String(services[0].id));
    }
  }, [services, selectedServiceId]);

  const fetchReport = async () => {
    if (!selectedServiceId) return;
    try {
      setLoading(true);
      setError("");
      const response = await api.get(
        `/reports/uptime/${selectedServiceId}?period=${period}`
      );
      setReport(response.data);
    } catch (err) {
      console.error("Unable to fetch uptime report:", err);
      setReport(null);
      setError(
        err.response?.data?.message ||
          "Unable to load uptime report. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [selectedServiceId, period]);

  const formatTime = (v) =>
    v === null || v === undefined ? "--" : `${Number(v).toFixed(2)} ms`;

  const uptime = Number(report?.uptimePercentage || 0);
  const successfulChecks = report?.successfulChecks || 0;
  const failedChecks = report?.failedChecks || 0;
  const totalChecks = report?.totalChecks || 0;

  const stats = [
    { title: "Total Checks", value: totalChecks, description: "Health checks performed", icon: Activity, color: "bg-blue-500/10 text-blue-400" },
    { title: "Successful", value: successfulChecks, description: "Service responded successfully", icon: CheckCircle2, color: "bg-emerald-500/10 text-emerald-400" },
    { title: "Failed", value: failedChecks, description: "Unsuccessful health checks", icon: XCircle, color: "bg-red-500/10 text-red-400" },
    { title: "Slow Checks", value: report?.slowChecks ?? 0, description: "Exceeded threshold", icon: Clock, color: "bg-orange-500/10 text-orange-400" },
  ];

  const responseMetrics = [
    { label: "Minimum", value: report?.minimumResponseTime, color: "bg-emerald-500" },
    { label: "Average", value: report?.averageResponseTime, color: "bg-blue-500" },
    { label: "Maximum", value: report?.maximumResponseTime, color: "bg-orange-500" },
  ];

  const maxResponseTime = Math.max(
    ...responseMetrics.map((i) => Number(i.value || 0)),
    1
  );

  return (
    <div className="w-full min-w-0 space-y-6">
      <PageHeader
        eyebrow="Reporting"
        title="Uptime Reports"
        description="Analyze service availability and response performance."
        actions={
          <button
            onClick={fetchReport}
            disabled={loading || !selectedServiceId}
            className="btn-secondary"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            Refresh Report
          </button>
        }
      />

      {/* Filters */}
      <section className="surface flex flex-col gap-4 p-5 sm:flex-row sm:items-end sm:justify-between sm:p-6">
        <div className="w-full sm:max-w-sm">
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[color:var(--color-muted)]">
            Select Service
          </label>
          <select
            value={selectedServiceId}
            onChange={(e) => setSelectedServiceId(e.target.value)}
            className="input-base"
          >
            {services.length === 0 && <option value="">No services available</option>}
            {services.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[color:var(--color-muted)]">
            Report Period
          </label>
          <div className="flex rounded-xl border border-[color:var(--color-line-strong)] bg-[#0a1425] p-1">
            {["24H", "7D", "30D"].map((item) => (
              <button
                key={item}
                onClick={() => setPeriod(item)}
                className={`rounded-lg px-4 py-1.5 text-sm font-semibold transition ${
                  period === item
                    ? "bg-[color:var(--color-brand)] text-white"
                    : "text-[color:var(--color-muted)] hover:text-white"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </section>

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-500/25 bg-red-500/10 p-4 text-sm text-red-300">
          <AlertTriangle size={18} /> {error}
        </div>
      )}

      {loading && (
        <div className="surface p-10 text-center text-[color:var(--color-muted)]">
          <RefreshCw size={22} className="mx-auto mb-3 animate-spin" />
          Loading uptime report…
        </div>
      )}

      {!loading && services.length === 0 && (
        <div className="surface p-10 text-center">
          <Activity size={28} className="mx-auto mb-3 text-[color:var(--color-faint)]" />
          <p className="font-semibold text-white">No services available</p>
          <p className="mt-1 text-sm text-[color:var(--color-faint)]">
            Add a monitored service to generate uptime reports.
          </p>
        </div>
      )}

      {!loading && report && (
        <>
          <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
            <div className="surface p-6">
              <div className="flex items-center gap-2">
                <Gauge size={17} className="text-[color:var(--color-brand)]" />
                <h3 className="font-semibold text-white">Service Availability</h3>
              </div>
              <p className="mt-1 text-xs text-[color:var(--color-faint)]">
                {report.serviceName} · {report.period}
              </p>

              <div className="mt-6 flex justify-center">
                <div
                  className="relative flex h-40 w-40 items-center justify-center rounded-full"
                  style={{
                    background: `conic-gradient(#10b981 ${Math.min(
                      Math.max(uptime, 0),
                      100
                    )}%, #334155 0)`,
                  }}
                >
                  <div className="flex h-32 w-32 flex-col items-center justify-center rounded-full bg-[color:var(--color-surface)]">
                    <p className="text-2xl font-bold text-white">{uptime.toFixed(2)}%</p>
                    <p className="mt-0.5 text-[11px] text-[color:var(--color-faint)]">Uptime</p>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex justify-between border-t border-[color:var(--color-line)] pt-4 text-sm">
                <span className="text-[color:var(--color-muted)]">Availability</span>
                <span
                  className={`font-semibold ${
                    uptime >= 99
                      ? "text-emerald-400"
                      : uptime >= 95
                        ? "text-yellow-400"
                        : "text-red-400"
                  }`}
                >
                  {uptime >= 99 ? "Excellent" : uptime >= 95 ? "Good" : "Needs Attention"}
                </span>
              </div>
            </div>

            <div className="surface p-6 xl:col-span-2">
              <div className="flex items-center gap-2">
                <BarChart3 size={17} className="text-[color:var(--color-brand)]" />
                <h3 className="font-semibold text-white">Health Check Distribution</h3>
              </div>
              <p className="mt-1 text-xs text-[color:var(--color-faint)]">
                Successful versus failed health checks
              </p>

              <div className="mt-6 space-y-5">
                <BarRow label="Successful" count={successfulChecks} total={totalChecks} color="bg-emerald-500" text="text-emerald-400" />
                <BarRow label="Failed" count={failedChecks} total={totalChecks} color="bg-red-500" text="text-red-400" />

                <div className="grid grid-cols-2 gap-4 border-t border-[color:var(--color-line)] pt-5">
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-wider text-[color:var(--color-faint)]">
                      Successful Rate
                    </p>
                    <p className="mt-1 text-xl font-bold text-emerald-400">
                      {totalChecks > 0 ? ((successfulChecks / totalChecks) * 100).toFixed(2) : "0.00"}%
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-wider text-[color:var(--color-faint)]">
                      Failed Rate
                    </p>
                    <p className="mt-1 text-xl font-bold text-red-400">
                      {totalChecks > 0 ? ((failedChecks / totalChecks) * 100).toFixed(2) : "0.00"}%
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.title} className="surface surface-hover p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-[color:var(--color-muted)]">
                      {stat.title}
                    </p>
                    <div className={`rounded-xl p-2.5 ${stat.color}`}>
                      <Icon size={18} />
                    </div>
                  </div>
                  <p className="mt-5 text-3xl font-bold tracking-tight text-white">
                    {stat.value}
                  </p>
                  <p className="mt-1.5 text-xs text-[color:var(--color-faint)]">
                    {stat.description}
                  </p>
                </div>
              );
            })}
          </section>

          <section className="surface p-6">
            <div className="flex items-center gap-2">
              <TrendingUp size={17} className="text-[color:var(--color-brand)]" />
              <h3 className="font-semibold text-white">Response Time Analysis</h3>
            </div>
            <p className="mt-1 text-xs text-[color:var(--color-faint)]">
              Response time measurements in milliseconds
            </p>

            <div className="mt-6 space-y-5">
              {responseMetrics.map((item) => {
                const value = Number(item.value || 0);
                return (
                  <div key={item.label}>
                    <div className="mb-1.5 flex items-center justify-between text-sm">
                      <span className="text-[color:var(--color-muted)]">{item.label}</span>
                      <span className="font-semibold text-white">{formatTime(item.value)}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-700/50">
                      <div
                        className={`h-full rounded-full ${item.color} transition-all`}
                        style={{ width: `${(value / maxResponseTime) * 100}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[color:var(--color-line)] pt-5 text-xs text-[color:var(--color-faint)]">
            <span>Report for {report.serviceName}</span>
            <span className="flex items-center gap-1.5">
              <Activity size={13} className="text-emerald-400" />
              Report generated successfully
            </span>
          </div>
        </>
      )}
    </div>
  );
}

function BarRow({ label, count, total, color, text }) {
  const pct = total > 0 ? (count / total) * 100 : 0;
  return (
    <div>
      <div className="mb-1.5 flex justify-between text-sm">
        <span className="text-[color:var(--color-muted)]">{label}</span>
        <span className={`font-semibold ${text}`}>{count}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-slate-700/50">
        <div className={`h-full rounded-full ${color} transition-all`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default UptimeReports;