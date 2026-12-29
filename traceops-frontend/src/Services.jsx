import { useEffect, useState } from "react";
import {
  RefreshCw,
  Plus,
  X,
  Pause,
  Play,
  Trash2,
  Clock,
  Activity,
  Search,
  Filter,
  ArrowUpDown,
  Server,
  CheckCircle2,
  AlertTriangle,
  Gauge,
} from "lucide-react";
import api from "./api";
import PageHeader from "./components/PageHeader";
import StatusBadge from "./components/StatusBadge";

function Services() {
  const [services, setServices] = useState([]);
  const [uptimeStats, setUptimeStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [actionServiceId, setActionServiceId] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [environmentFilter, setEnvironmentFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("newest");

  const [formData, setFormData] = useState({
    name: "",
    url: "",
    healthEndpoint: "/actuator/health",
    environment: "DEVELOPMENT",
    responseTimeThresholdMs: 1000,
  });

  const calculateUptime = (records) => {
    if (!records || records.length === 0) {
      return { percentage: null, totalChecks: 0, successfulChecks: 0 };
    }
    const successfulChecks = records.filter(
      (r) => r.status?.toUpperCase() === "UP"
    ).length;
    return {
      percentage: (successfulChecks / records.length) * 100,
      totalChecks: records.length,
      successfulChecks,
    };
  };

  const fetchServiceMetrics = async (serviceList) => {
    const uptimes = {};

    await Promise.all(
      serviceList.map(async (service) => {
        try {
          const response = await api.get(
            `/services/${service.id}/history?page=0&size=100`
          );
          const records = Array.isArray(response.data)
            ? response.data
            : response.data?.content || [];

          uptimes[service.id] = calculateUptime(records);
        } catch (err) {
          console.error(`Failed to fetch history for service ${service.id}:`, err);
          uptimes[service.id] = { percentage: null, totalChecks: 0, successfulChecks: 0 };
        }
      })
    );

    setUptimeStats(uptimes);
  };

  const fetchServices = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/services");
      const list = Array.isArray(response.data)
        ? response.data
        : response.data?.content || [];

      setServices(list);
      await fetchServiceMetrics(list);
    } catch (err) {
      console.error("Failed to fetch services:", err);
      setError(
        err.response?.status === 401
          ? "Authentication failed. Please check your JWT token."
          : err.response?.data?.message ||
              "Unable to load services. Check whether the backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const filteredServices = services
    .filter((service) => {
      const search = searchTerm.trim().toLowerCase();
      const matchesSearch =
        !search ||
        service.name?.toLowerCase().includes(search) ||
        service.url?.toLowerCase().includes(search) ||
        String(service.id).includes(search);
      const matchesStatus =
        statusFilter === "ALL" || service.status?.toUpperCase() === statusFilter;
      const matchesEnv =
        environmentFilter === "ALL" ||
        service.environment?.toUpperCase() === environmentFilter;
      return matchesSearch && matchesStatus && matchesEnv;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "nameAsc": return (a.name || "").localeCompare(b.name || "");
        case "nameDesc": return (b.name || "").localeCompare(a.name || "");
        case "responseAsc": return (a.responseTimeMs ?? Infinity) - (b.responseTimeMs ?? Infinity);
        case "responseDesc": return (b.responseTimeMs ?? -Infinity) - (a.responseTimeMs ?? -Infinity);
        case "uptimeAsc": return (uptimeStats[a.id]?.percentage ?? -1) - (uptimeStats[b.id]?.percentage ?? -1);
        case "uptimeDesc": return (uptimeStats[b.id]?.percentage ?? -1) - (uptimeStats[a.id]?.percentage ?? -1);
        case "oldest": return Number(a.id) - Number(b.id);
        case "newest":
        default: return Number(b.id) - Number(a.id);
      }
    });

  const clearFilters = () => {
    setSearchTerm("");
    setStatusFilter("ALL");
    setEnvironmentFilter("ALL");
    setSortBy("newest");
  };

  const hasActiveFilters =
    searchTerm !== "" ||
    statusFilter !== "ALL" ||
    environmentFilter !== "ALL" ||
    sortBy !== "newest";

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "responseTimeThresholdMs" ? Number(value) : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError("");
      setSuccess("");
      await api.post("/services", formData);
      setSuccess("Service added successfully!");
      setFormData({
        name: "",
        url: "",
        healthEndpoint: "/actuator/health",
        environment: "DEVELOPMENT",
        responseTimeThresholdMs: 1000,
      });
      setShowForm(false);
      await fetchServices();
    } catch (err) {
      console.error("Failed to add service:", err);
      setError(
        err.response?.data?.message || "Failed to add service. Please check your details."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleMonitoringToggle = async (service) => {
    try {
      setActionServiceId(service.id);
      setError("");
      setSuccess("");
      if (service.status === "PAUSED") {
        await api.put(`/services/${service.id}/resume`);
        setSuccess(`${service.name} monitoring resumed successfully!`);
      } else {
        await api.put(`/services/${service.id}/pause`);
        setSuccess(`${service.name} monitoring paused successfully!`);
      }
      await fetchServices();
    } catch (err) {
      console.error("Monitoring action failed:", err);
      setError(err.response?.data?.message || "Unable to update monitoring status.");
    } finally {
      setActionServiceId(null);
    }
  };

  const handleDeleteService = async (service) => {
    if (
      !window.confirm(
        `Are you sure you want to delete "${service.name}"?\n\nThis action cannot be undone.`
      )
    )
      return;

    try {
      setActionServiceId(service.id);
      setError("");
      setSuccess("");
      await api.delete(`/services/${service.id}`);
      setSuccess(`${service.name} deleted successfully!`);
      await fetchServices();
    } catch (err) {
      console.error("Delete service failed:", err);
      setError(
        err.response?.data?.message ||
          (err.response?.status === 409
            ? "Cannot delete this service because it has open incidents."
            : "Unable to delete service.")
      );
    } finally {
      setActionServiceId(null);
    }
  };

  const renderUptime = (serviceId) => {
    const uptime = uptimeStats[serviceId];
    if (!uptime || uptime.percentage === null) {
      return <span className="text-xs text-[color:var(--color-faint)]">No data</span>;
    }
    const p = uptime.percentage;
    const color = p >= 99 ? "bg-emerald-500" : p >= 95 ? "bg-yellow-500" : "bg-red-500";
    const textColor = p >= 99 ? "text-emerald-400" : p >= 95 ? "text-yellow-400" : "text-red-400";

    return (
      <div className="min-w-[110px]">
        <span className={`text-sm font-semibold ${textColor}`}>{p.toFixed(1)}%</span>
        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-700/50">
          <div
            className={`h-full rounded-full transition-all duration-500 ${color}`}
            style={{ width: `${p}%` }}
          />
        </div>
      </div>
    );
  };

  const formatLastChecked = (v) => {
    if (!v) return "Not checked yet";
    const d = new Date(v);
    return Number.isNaN(d.getTime()) ? "Unavailable" : d.toLocaleString();
  };

  const formatResponseTime = (v) =>
    v === null || v === undefined ? "N/A" : `${v} ms`;

  return (
    <div className="w-full min-w-0 space-y-6">
      <PageHeader
        eyebrow="Infrastructure"
        title="Monitored Services"
        description="Manage, monitor and track the health of your applications."
        actions={
          <>
            <button onClick={fetchServices} disabled={loading} className="btn-secondary">
              <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
            <button
              onClick={() => {
                setShowForm(!showForm);
                setError("");
                setSuccess("");
              }}
              className="btn-primary"
            >
              {showForm ? <X size={15} /> : <Plus size={15} />}
              {showForm ? "Close" : "Add Service"}
            </button>
          </>
        }
      />

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-500/25 bg-red-500/10 p-4 text-sm text-red-300">
          <AlertTriangle size={18} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {success && (
        <div className="flex items-start gap-3 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-4 text-sm text-emerald-300">
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
          {success}
        </div>
      )}

      {showForm && (
        <div className="surface overflow-hidden">
          <div className="flex items-center gap-3 border-b border-[color:var(--color-line)] px-6 py-5">
            <div className="rounded-xl bg-[color:var(--color-brand)]/10 p-2.5 text-[color:var(--color-brand)]">
              <Plus size={18} />
            </div>
            <div>
              <h3 className="font-semibold text-white">Add New Service</h3>
              <p className="mt-0.5 text-xs text-[color:var(--color-faint)]">
                Configure a new application for health monitoring.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 p-6">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <FormField label="Service Name">
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Payment Service"
                  required
                  className="input-base"
                />
              </FormField>

              <FormField label="Service URL">
                <input
                  type="url"
                  name="url"
                  value={formData.url}
                  onChange={handleChange}
                  placeholder="http://localhost:8083"
                  required
                  className="input-base"
                />
              </FormField>

              <FormField label="Health Endpoint">
                <input
                  type="text"
                  name="healthEndpoint"
                  value={formData.healthEndpoint}
                  onChange={handleChange}
                  placeholder="/actuator/health"
                  required
                  className="input-base"
                />
              </FormField>

              <FormField label="Environment">
                <select
                  name="environment"
                  value={formData.environment}
                  onChange={handleChange}
                  className="input-base"
                >
                  <option value="DEVELOPMENT">DEVELOPMENT</option>
                  <option value="TESTING">TESTING</option>
                  <option value="STAGING">STAGING</option>
                  <option value="PRODUCTION">PRODUCTION</option>
                </select>
              </FormField>

              <FormField label="Response Time Threshold (ms)">
                <input
                  type="number"
                  name="responseTimeThresholdMs"
                  value={formData.responseTimeThresholdMs}
                  onChange={handleChange}
                  min="100"
                  max="60000"
                  required
                  className="input-base"
                />
              </FormField>
            </div>

            <div className="flex justify-end gap-2 border-t border-[color:var(--color-line)] pt-5">
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="btn-primary">
                {saving ? (
                  <>
                    <RefreshCw size={15} className="animate-spin" /> Saving…
                  </>
                ) : (
                  <>
                    <Plus size={15} /> Save Service
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Services table */}
      <div className="surface overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[color:var(--color-line)] p-5 sm:p-6">
          <div>
            <div className="flex items-center gap-2">
              <Activity size={17} className="text-[color:var(--color-brand)]" />
              <h3 className="font-semibold text-white">All Services</h3>
            </div>
            <p className="mt-1.5 text-xs text-[color:var(--color-faint)]">
              Live data from your TraceOps backend · Uptime based on latest 100 checks
            </p>
          </div>
          <span className="rounded-full border border-[color:var(--color-brand)]/25 bg-[color:var(--color-brand)]/10 px-3 py-1 text-[11px] font-semibold text-blue-300">
            {filteredServices.length} of {services.length}
          </span>
        </div>

        {/* Search + Filters */}
        <div className="space-y-3 border-b border-[color:var(--color-line)] bg-white/[0.015] p-5">
          <div className="relative">
            <Search
              size={17}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[color:var(--color-faint)]"
            />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by service name, URL or ID…"
              className="input-base pl-10"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1.5 text-xs font-medium text-[color:var(--color-faint)]">
              <Filter size={14} /> Filters
            </span>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-base w-auto py-2 text-xs"
            >
              <option value="ALL">All Statuses</option>
              <option value="UP">UP</option>
              <option value="DOWN">DOWN</option>
              <option value="PAUSED">PAUSED</option>
            </select>

            <select
              value={environmentFilter}
              onChange={(e) => setEnvironmentFilter(e.target.value)}
              className="input-base w-auto py-2 text-xs"
            >
              <option value="ALL">All Environments</option>
              <option value="DEVELOPMENT">DEVELOPMENT</option>
              <option value="TESTING">TESTING</option>
              <option value="STAGING">STAGING</option>
              <option value="PRODUCTION">PRODUCTION</option>
            </select>

            <span className="flex items-center gap-1.5 text-xs font-medium text-[color:var(--color-faint)]">
              <ArrowUpDown size={14} /> Sort
            </span>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="input-base w-auto py-2 text-xs"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="nameAsc">Name: A → Z</option>
              <option value="nameDesc">Name: Z → A</option>
              <option value="responseAsc">Response: Low → High</option>
              <option value="responseDesc">Response: High → Low</option>
              <option value="uptimeDesc">Uptime: High → Low</option>
              <option value="uptimeAsc">Uptime: Low → High</option>
            </select>

            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/20 px-2.5 py-2 text-xs font-medium text-red-300 transition hover:bg-red-500/10"
              >
                <X size={13} /> Clear
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3 p-14 text-[color:var(--color-muted)]">
            <RefreshCw size={22} className="animate-spin text-[color:var(--color-brand)]" />
            <p className="text-sm">Loading services…</p>
          </div>
        ) : services.length === 0 ? (
          <EmptyState
            icon={Server}
            title="No services found"
            description="Add your first service to start monitoring."
          />
        ) : filteredServices.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No matching services"
            description="Try changing your search or filters."
            action={
              <button onClick={clearFilters} className="btn-primary mt-2">
                Clear Filters
              </button>
            }
          />
        ) : (
          <div className="overflow-x-auto no-x-scroll pb-2">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead className="bg-white/[0.02] text-[11px] uppercase tracking-wider text-[color:var(--color-faint)]">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Service</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 font-semibold">Uptime</th>
                  <th className="px-5 py-3.5 font-semibold">Response</th>
                  <th className="px-5 py-3.5 font-semibold">Last Checked</th>
                  <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[color:var(--color-line)]">
                {filteredServices.map((service) => (
                  <tr key={service.id} className="transition-colors hover:bg-white/[0.025]">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-slate-200">{service.name}</p>
                        <span className="rounded-md border border-[color:var(--color-line)] bg-white/[0.03] px-1.5 py-0.5 text-[10px] font-medium text-[color:var(--color-faint)]">
                          {service.environment}
                        </span>
                      </div>
                      <p className="mt-0.5 max-w-[260px] truncate text-xs text-[color:var(--color-faint)]">
                        {service.url}
                      </p>
                    </td>

                    <td className="px-5 py-3.5">
                      <StatusBadge status={service.status} pulse />
                    </td>

                    <td className="px-5 py-3.5">{renderUptime(service.id)}</td>

                    <td className="px-5 py-3.5">
                      <span className="flex items-center gap-1.5 text-sm text-slate-300">
                        <Gauge size={14} className="text-[color:var(--color-brand)]" />
                        {formatResponseTime(service.responseTimeMs)}
                      </span>
                    </td>

                    <td className="px-5 py-3.5 text-xs text-[color:var(--color-muted)]">
                      <div className="flex items-center gap-1.5">
                        <Clock size={13} className="text-[color:var(--color-faint)]" />
                        {formatLastChecked(service.lastCheckedAt)}
                      </div>
                    </td>

                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleMonitoringToggle(service)}
                          disabled={actionServiceId === service.id}
                          className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition disabled:opacity-50 ${
                            service.status === "PAUSED"
                              ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
                              : "border-yellow-500/25 bg-yellow-500/10 text-yellow-300 hover:bg-yellow-500/20"
                          }`}
                        >
                          {service.status === "PAUSED" ? (
                            <>
                              <Play size={12} />
                              {actionServiceId === service.id ? "…" : "Resume"}
                            </>
                          ) : (
                            <>
                              <Pause size={12} />
                              {actionServiceId === service.id ? "…" : "Pause"}
                            </>
                          )}
                        </button>

                        <button
                          onClick={() => handleDeleteService(service)}
                          disabled={actionServiceId === service.id}
                          className="flex items-center gap-1.5 rounded-lg border border-red-500/25 bg-red-500/10 px-2.5 py-1.5 text-xs font-medium text-red-300 transition hover:bg-red-500/20 disabled:opacity-50"
                        >
                          <Trash2 size={12} />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function FormField({ label, children }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[color:var(--color-muted)]">
        {label}
      </label>
      {children}
    </div>
  );
}

function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center p-14 text-center">
      <div className="mb-4 rounded-2xl bg-[color:var(--color-brand)]/10 p-4 text-[color:var(--color-brand)]">
        <Icon size={28} />
      </div>
      <p className="font-semibold text-white">{title}</p>
      <p className="mt-1.5 text-sm text-[color:var(--color-faint)]">{description}</p>
      {action}
    </div>
  );
}

export default Services;