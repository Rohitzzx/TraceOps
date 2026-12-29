import { useEffect, useState } from "react";
import {
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Check,
  Eye,
  Search,
  X,
  Activity,
  Timer,
  Calendar,
  Server,
} from "lucide-react";
import api from "./api";
import PageHeader from "./components/PageHeader";
import StatusBadge from "./components/StatusBadge";

function Incidents() {
  const [incidents, setIncidents] = useState([]);
  const [filter, setFilter] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [actionId, setActionId] = useState(null);
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(Date.now());

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  const fetchIncidents = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await api.get("/incidents");
      const data = Array.isArray(response.data)
        ? response.data
        : response.data?.content || [];
      setIncidents(data);
    } catch (err) {
      console.error("Failed to fetch incidents:", err);
      setError(
        err.response?.data?.message || "Unable to load incidents. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIncidents();
  }, []);

  const handleViewDetails = async (incident) => {
    setSelectedIncident(incident);
    try {
      setDetailLoading(true);
      const response = await api.get(`/incidents/${incident.id}`);
      setSelectedIncident(response.data);
    } catch (err) {
      console.error("Failed to fetch incident details:", err);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleResolve = async (incident) => {
    if (!window.confirm(`Are you sure you want to resolve incident #${incident.id}?`))
      return;

    try {
      setActionId(incident.id);
      setError("");
      setSuccess("");
      await api.put(`/incidents/${incident.id}/status`, null, {
        params: { status: "RESOLVED" },
      });
      setSuccess(`Incident #${incident.id} resolved successfully!`);
      await fetchIncidents();

      if (selectedIncident?.id === incident.id) {
        try {
          const response = await api.get(`/incidents/${incident.id}`);
          setSelectedIncident(response.data);
        } catch {
          setSelectedIncident(null);
        }
      }
    } catch (err) {
      console.error("Failed to resolve incident:", err);
      setError(err.response?.data?.message || "Unable to resolve this incident.");
    } finally {
      setActionId(null);
    }
  };

  const filteredIncidents = incidents.filter((incident) => {
    const search = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !search ||
      String(incident.id).includes(search) ||
      incident.serviceName?.toLowerCase().includes(search) ||
      incident.title?.toLowerCase().includes(search) ||
      incident.description?.toLowerCase().includes(search);
    const matchesFilter =
      filter === "ALL" || incident.status?.toUpperCase() === filter;
    return matchesSearch && matchesFilter;
  });

  const openCount = incidents.filter((i) => i.status?.toUpperCase() === "OPEN").length;
  const resolvedCount = incidents.filter((i) => i.status?.toUpperCase() === "RESOLVED").length;

  const formatDate = (date) => {
    if (!date) return "--";
    const d = new Date(date);
    return Number.isNaN(d.getTime()) ? "Unavailable" : d.toLocaleString();
  };

  const calculateDuration = (startedAt, resolvedAt) => {
    if (!startedAt) return "--";
    const start = new Date(startedAt).getTime();
    const end = resolvedAt ? new Date(resolvedAt).getTime() : currentTime;
    if (Number.isNaN(start) || Number.isNaN(end) || end < start) return "--";

    const totalSeconds = Math.floor((end - start) / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (days > 0) return `${days}d ${hours}h ${minutes}m`;
    if (hours > 0) return `${hours}h ${minutes}m ${seconds}s`;
    if (minutes > 0) return `${minutes}m ${seconds}s`;
    return `${seconds}s`;
  };

  const isOpen = (i) => i.status?.toUpperCase() === "OPEN";

  const TimelineEvent = ({ icon: Icon, title, description, date, color, last }) => (
    <div className="relative flex gap-4">
      <div className="flex flex-col items-center">
        <div className={`z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${color}`}>
          <Icon size={16} />
        </div>
        {!last && <div className="my-1 min-h-8 w-px flex-1 bg-[color:var(--color-line-strong)]" />}
      </div>
      <div className="min-w-0 flex-1 pb-6">
        <p className="font-semibold text-white">{title}</p>
        <p className="mt-1 text-sm text-[color:var(--color-muted)]">{description}</p>
        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[color:var(--color-faint)]">
          <Clock size={12} /> {formatDate(date)}
        </p>
      </div>
    </div>
  );

  return (
    <div className="w-full min-w-0 space-y-6">
      <PageHeader
        eyebrow="Operations"
        title="Incident Management"
        description="Investigate, track and resolve service interruptions."
        actions={
          <button onClick={fetchIncidents} disabled={loading} className="btn-secondary">
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        }
      />

      {error && (
        <div className="rounded-xl border border-red-500/25 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-4 text-sm text-emerald-300">
          {success}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { label: "Total Incidents", value: incidents.length, icon: AlertTriangle, color: "bg-blue-500/10 text-blue-400", valueClass: "text-white" },
          { label: "Open Incidents", value: openCount, icon: AlertTriangle, color: "bg-red-500/10 text-red-400", valueClass: "text-red-400" },
          { label: "Resolved", value: resolvedCount, icon: CheckCircle2, color: "bg-emerald-500/10 text-emerald-400", valueClass: "text-emerald-400" },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="surface p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-[color:var(--color-muted)]">{s.label}</p>
                <div className={`rounded-xl p-2.5 ${s.color}`}>
                  <Icon size={18} />
                </div>
              </div>
              <p className={`mt-5 text-3xl font-bold tracking-tight ${s.valueClass}`}>{s.value}</p>
            </div>
          );
        })}
      </div>

      {/* Search */}
      <div className="relative">
        <Search
          size={17}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[color:var(--color-faint)]"
        />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search by incident ID, service, title or description…"
          className="input-base pl-10"
        />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        {["ALL", "OPEN", "RESOLVED"].map((item) => {
          const count =
            item === "ALL"
              ? incidents.length
              : item === "OPEN"
                ? openCount
                : resolvedCount;
          return (
            <button
              key={item}
              onClick={() => setFilter(item)}
              className={`rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                filter === item
                  ? "bg-[color:var(--color-brand)] text-white"
                  : "border border-[color:var(--color-line-strong)] text-[color:var(--color-muted)] hover:bg-white/[0.05] hover:text-white"
              }`}
            >
              {item === "ALL" ? "All" : item === "OPEN" ? "Open" : "Resolved"} ({count})
            </button>
          );
        })}

        {(searchTerm || filter !== "ALL") && (
          <button
            onClick={() => {
              setSearchTerm("");
              setFilter("ALL");
            }}
            className="btn-ghost text-xs"
          >
            <X size={14} /> Clear
          </button>
        )}
      </div>

      {/* Table */}
      <div className="surface overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[color:var(--color-line)] p-5 sm:p-6">
          <div>
            <h3 className="font-semibold text-white">Incident Records</h3>
            <p className="mt-1.5 text-xs text-[color:var(--color-faint)]">
              Real-time records from your backend
            </p>
          </div>
          <span className="rounded-full border border-[color:var(--color-brand)]/25 bg-[color:var(--color-brand)]/10 px-3 py-1 text-[11px] font-semibold text-blue-300">
            {filteredIncidents.length} of {incidents.length}
          </span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-3 p-12 text-[color:var(--color-muted)]">
            <RefreshCw size={18} className="animate-spin" /> Loading incidents…
          </div>
        ) : filteredIncidents.length === 0 ? (
          <div className="p-12 text-center">
            <CheckCircle2 size={30} className="mx-auto text-emerald-400" />
            <p className="mt-3 font-semibold text-white">No incidents found</p>
            <p className="mt-1 text-sm text-[color:var(--color-faint)]">
              Try changing your search or filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left text-sm">
              <thead className="bg-white/[0.02] text-[11px] uppercase tracking-wider text-[color:var(--color-faint)]">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">ID</th>
                  <th className="px-5 py-3.5 font-semibold">Service</th>
                  <th className="px-5 py-3.5 font-semibold">Incident</th>
                  <th className="px-5 py-3.5 font-semibold">Started</th>
                  <th className="px-5 py-3.5 font-semibold">Duration</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[color:var(--color-line)]">
                {filteredIncidents.map((incident) => (
                  <tr key={incident.id} className="transition-colors hover:bg-white/[0.025]">
                    <td className="px-5 py-3.5 text-[color:var(--color-muted)]">#{incident.id}</td>
                    <td className="px-5 py-3.5 font-medium text-white">{incident.serviceName}</td>
                    <td className="max-w-xs px-5 py-3.5">
                      <p className="font-medium text-slate-200">{incident.title}</p>
                      <p className="mt-0.5 truncate text-xs text-[color:var(--color-faint)]">
                        {incident.description}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[color:var(--color-muted)]">
                      {formatDate(incident.startedAt)}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-300">
                      {calculateDuration(incident.startedAt, incident.resolvedAt)}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={incident.status} />
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleViewDetails(incident)}
                          className="rounded-lg border border-[color:var(--color-line-strong)] p-2 text-[color:var(--color-muted)] transition hover:bg-white/[0.05] hover:text-white"
                          aria-label="View details"
                        >
                          <Eye size={15} />
                        </button>
                        {isOpen(incident) && (
                          <button
                            onClick={() => handleResolve(incident)}
                            disabled={actionId === incident.id}
                            className="flex items-center gap-1.5 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/20 disabled:opacity-50"
                          >
                            <Check size={13} />
                            {actionId === incident.id ? "Resolving…" : "Resolve"}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {selectedIncident && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedIncident(null);
          }}
        >
          <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-[color:var(--color-line-strong)] bg-[color:var(--color-surface)] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[color:var(--color-line)] p-6">
              <div>
                <h3 className="text-lg font-bold text-white">Incident Details</h3>
                <p className="mt-0.5 text-sm text-[color:var(--color-faint)]">
                  Incident #{selectedIncident.id}
                </p>
              </div>
              <button
                onClick={() => setSelectedIncident(null)}
                className="rounded-lg p-2 text-[color:var(--color-muted)] hover:bg-white/[0.05] hover:text-white"
                aria-label="Close"
              >
                <X size={19} />
              </button>
            </div>

            {detailLoading ? (
              <div className="flex items-center justify-center gap-3 p-12 text-[color:var(--color-muted)]">
                <RefreshCw size={18} className="animate-spin" />
                Loading details…
              </div>
            ) : (
              <div className="max-h-[70vh] space-y-5 overflow-y-auto p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <StatusBadge status={selectedIncident.status} />
                  <span className="text-sm text-[color:var(--color-faint)]">
                    #{selectedIncident.id}
                  </span>
                </div>

                <div className="rounded-xl border border-[color:var(--color-line)] bg-white/[0.02] p-5">
                  <div className="flex items-start gap-3">
                    <div className="rounded-lg bg-red-500/10 p-2.5 text-red-400">
                      <AlertTriangle size={19} />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-base font-semibold text-white">
                        {selectedIncident.title}
                      </h4>
                      <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[color:var(--color-muted)]">
                        {selectedIncident.description || "No description available."}
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="mb-3 text-sm font-semibold text-white">Information</h4>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <InfoTile icon={Server} label="Affected Service" value={selectedIncident.serviceName || "Unknown"} />
                    <InfoTile
                      icon={Timer}
                      label="Duration"
                      value={calculateDuration(selectedIncident.startedAt, selectedIncident.resolvedAt)}
                    />
                    <InfoTile icon={Calendar} label="Started At" value={formatDate(selectedIncident.startedAt)} small />
                    <InfoTile icon={CheckCircle2} label="Resolved At" value={formatDate(selectedIncident.resolvedAt)} small />
                  </div>
                </div>

                <div>
                  <h4 className="mb-4 flex items-center gap-2 text-sm font-semibold text-white">
                    <Activity size={15} className="text-[color:var(--color-brand)]" />
                    Timeline
                  </h4>

                  <div className="pl-1">
                    <TimelineEvent
                      icon={AlertTriangle}
                      title="Incident Detected"
                      description="The service interruption was recorded by TraceOps."
                      date={selectedIncident.startedAt}
                      color="bg-red-500/10 text-red-400"
                      last={!selectedIncident.resolvedAt}
                    />
                    {selectedIncident.resolvedAt && (
                      <TimelineEvent
                        icon={CheckCircle2}
                        title="Incident Resolved"
                        description="The incident was marked as resolved."
                        date={selectedIncident.resolvedAt}
                        color="bg-emerald-500/10 text-emerald-400"
                        last
                      />
                    )}
                    {isOpen(selectedIncident) && (
                      <div className="ml-13 rounded-lg border border-red-500/20 bg-red-500/5 p-3">
                        <p className="text-sm font-medium text-red-300">Incident is still open</p>
                        <p className="mt-1 text-xs text-[color:var(--color-faint)]">
                          Duration continues until this incident is resolved.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-wrap justify-end gap-2 border-t border-[color:var(--color-line)] p-5">
              <button onClick={() => setSelectedIncident(null)} className="btn-secondary">
                Close
              </button>
              {isOpen(selectedIncident) && (
                <button
                  onClick={() => handleResolve(selectedIncident)}
                  disabled={actionId === selectedIncident.id || detailLoading}
                  className="btn-primary bg-emerald-600 hover:bg-emerald-500"
                >
                  <Check size={15} />
                  {actionId === selectedIncident.id ? "Resolving…" : "Resolve Incident"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function InfoTile({ icon: Icon, label, value, small }) {
  return (
    <div className="rounded-xl border border-[color:var(--color-line)] bg-white/[0.02] p-3.5">
      <div className="flex items-center gap-2 text-[color:var(--color-faint)]">
        <Icon size={14} />
        <span className="text-[11px] font-medium uppercase tracking-wider">{label}</span>
      </div>
      <p className={`mt-2 font-medium text-white ${small ? "text-sm" : ""}`}>{value}</p>
    </div>
  );
}

export default Incidents;