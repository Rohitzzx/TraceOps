import { useEffect, useState } from "react";
import {
  RefreshCw,
  Clock,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
  Server,
  AlertCircle,
  Activity,
} from "lucide-react";
import api from "./api";
import PageHeader from "./components/PageHeader";
import StatusBadge from "./components/StatusBadge";

function HealthHistory() {
  const [services, setServices] = useState([]);
  const [selectedService, setSelectedService] = useState("");
  const [history, setHistory] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(false);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [error, setError] = useState("");

  const pageSize = 10;

  const fetchServices = async () => {
    try {
      setServicesLoading(true);
      const response = await api.get("/services");
      setServices(response.data);

      if (response.data.length > 0) {
        setSelectedService((current) => {
          if (current && response.data.some((s) => String(s.id) === current)) return current;
          return String(response.data[0].id);
        });
      } else {
        setSelectedService("");
        setHistory([]);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load monitored services.");
    } finally {
      setServicesLoading(false);
    }
  };

  const fetchHistory = async () => {
    if (!selectedService) {
      setHistory([]);
      return;
    }
    try {
      setLoading(true);
      setError("");
      const response = await api.get(`/services/${selectedService}/history`, {
        params: { page, size: pageSize },
      });
      setHistory(response.data.content || []);
      setTotalPages(response.data.totalPages || 0);
      setTotalElements(response.data.totalElements || 0);
    } catch (err) {
      setHistory([]);
      setError(err.response?.data?.message || "Unable to load health history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchServices(); }, []);
  useEffect(() => { fetchHistory(); }, [selectedService, page]);

  const handleServiceChange = (e) => {
    setSelectedService(e.target.value);
    setPage(0);
  };

  const formatDate = (v) => {
    if (!v) return "N/A";
    const d = new Date(v);
    return Number.isNaN(d.getTime()) ? v : d.toLocaleString();
  };

  const selectedServiceDetails = services.find(
    (s) => String(s.id) === selectedService
  );

  return (
    <div className="w-full min-w-0 space-y-6">
      <PageHeader
        eyebrow="Monitoring"
        title="Health History"
        description="Track historical health checks and service performance."
        actions={
          <button
            onClick={() => { fetchServices(); fetchHistory(); }}
            disabled={loading || servicesLoading}
            className="btn-secondary"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        }
      />

      {/* Merged selector + summary */}
      <section className="surface p-5 sm:p-6">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <label className="mb-1.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[color:var(--color-muted)]">
              <Server size={14} className="text-[color:var(--color-brand)]" />
              Select Service
            </label>

            {servicesLoading ? (
              <p className="text-sm text-[color:var(--color-faint)]">Loading services…</p>
            ) : services.length === 0 ? (
              <p className="text-sm text-[color:var(--color-faint)]">
                No monitored services found. Add a service first.
              </p>
            ) : (
              <>
                <select
                  value={selectedService}
                  onChange={handleServiceChange}
                  className="input-base"
                >
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>

                {selectedServiceDetails && (
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                    <span className="rounded-lg border border-[color:var(--color-line)] bg-white/[0.03] px-2.5 py-1 text-xs font-medium text-[color:var(--color-muted)]">
                      {selectedServiceDetails.environment}
                    </span>
                    <StatusBadge status={selectedServiceDetails.status || "UNKNOWN"} pulse />
                  </div>
                )}
              </>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
            <MiniStat icon={Activity} label="Total Checks" value={totalElements} color="text-blue-400 bg-blue-500/10" />
            <MiniStat icon={Clock} label="On This Page" value={history.length} color="text-purple-400 bg-purple-500/10" />
          </div>
        </div>
      </section>

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-500/25 bg-red-500/10 p-4 text-sm text-red-300">
          <AlertCircle size={18} /> {error}
        </div>
      )}

      {/* Records */}
      <section className="surface overflow-hidden">
        <div className="border-b border-[color:var(--color-line)] p-5 sm:p-6">
          <h3 className="font-semibold text-white">Health Check Records</h3>
          <p className="mt-1 text-xs text-[color:var(--color-faint)]">
            Latest checks appear first
          </p>
        </div>

        {loading ? (
          <div className="p-12 text-center text-[color:var(--color-muted)]">
            <RefreshCw className="mx-auto mb-3 animate-spin" size={22} />
            Loading health history…
          </div>
        ) : history.length === 0 ? (
          <div className="p-12 text-center">
            <Activity size={32} className="mx-auto mb-3 text-[color:var(--color-faint)]" />
            <p className="font-semibold text-white">No health history found</p>
            <p className="mt-1 text-sm text-[color:var(--color-faint)]">
              Health check records will appear here once monitoring runs.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-white/[0.02] text-[11px] uppercase tracking-wider text-[color:var(--color-faint)]">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 font-semibold">Response</th>
                  <th className="px-5 py-3.5 font-semibold">Checked At</th>
                  <th className="px-5 py-3.5 font-semibold">Error</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[color:var(--color-line)]">
                {history.map((record) => (
                  <tr key={record.id} className="transition-colors hover:bg-white/[0.025]">
                    <td className="px-5 py-3.5">
                      <StatusBadge status={record.status} />
                    </td>
                    <td className="px-5 py-3.5 text-slate-300">
                      {record.responseTimeMs != null ? `${record.responseTimeMs} ms` : "N/A"}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-slate-300">
                      {formatDate(record.checkedAt)}
                    </td>
                    <td className="max-w-xs px-5 py-3.5 text-sm">
                      {record.errorMessage ? (
                        <span className="text-red-400" title={record.errorMessage}>
                          {record.errorMessage}
                        </span>
                      ) : (
                        <span className="text-[color:var(--color-faint)]">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-[color:var(--color-line)] p-5 sm:flex-row">
          <p className="text-sm text-[color:var(--color-muted)]">
            Page {totalPages === 0 ? 0 : page + 1} of {totalPages}
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((c) => c - 1)}
              disabled={page === 0 || loading}
              className="btn-secondary px-3 py-2 text-xs"
            >
              <ChevronLeft size={15} /> Previous
            </button>
            <button
              onClick={() => setPage((c) => c + 1)}
              disabled={page + 1 >= totalPages || loading}
              className="btn-secondary px-3 py-2 text-xs"
            >
              Next <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

function MiniStat({ icon: Icon, label, value, color }) {
  return (
    <div className="rounded-xl border border-[color:var(--color-line)] bg-white/[0.02] p-4">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-medium uppercase tracking-wider text-[color:var(--color-faint)]">
          {label}
        </p>
        <div className={`rounded-lg p-2 ${color}`}>
          <Icon size={15} />
        </div>
      </div>
      <p className="mt-2 text-2xl font-bold text-white">{value}</p>
    </div>
  );
}

export default HealthHistory;