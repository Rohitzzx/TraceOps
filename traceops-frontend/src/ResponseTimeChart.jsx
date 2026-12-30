import { useEffect, useState } from "react";
import { Activity, RefreshCw } from "lucide-react";
import api from "./api";

function ResponseTimeChart({ services = [] }) {
  const [selectedServiceId, setSelectedServiceId] = useState("");
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (services.length > 0 && !selectedServiceId) {
      setSelectedServiceId(String(services[0].id));
    }
  }, [services, selectedServiceId]);

  useEffect(() => {
    if (!selectedServiceId) return;
    let isMounted = true;

    const fetchHistory = async () => {
      try {
        setLoading(true);
        const response = await api.get(
          `/services/${selectedServiceId}/history?page=0&size=24`
        );
        if (!isMounted) return;
        const records = Array.isArray(response.data.content)
          ? response.data.content
          : [];
        setHistory(records.reverse());
        setError("");
      } catch (err) {
        console.error("Unable to fetch response-time history:", err);
        if (isMounted) {
          setError("Unable to load response-time history.");
          setHistory([]);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchHistory();
    const interval = setInterval(fetchHistory, 15000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [selectedServiceId]);

  const validRecords = history.filter(
    (r) => r.responseTimeMs !== null && r.responseTimeMs !== undefined
  );
  const maxResponseTime = Math.max(
    ...validRecords.map((r) => Number(r.responseTimeMs)),
    1
  );
  const latestRecord = validRecords[validRecords.length - 1];
  const averageResponseTime =
    validRecords.length > 0
      ? Math.round(
          validRecords.reduce((s, r) => s + Number(r.responseTimeMs), 0) /
            validRecords.length
        )
      : 0;

  const formatTime = (date) => {
    if (!date) return "--";
    return new Date(date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Activity size={17} className="text-[color:var(--color-brand)]" />
            <h3 className="font-semibold text-white">Response Time Trend</h3>
          </div>
          <p className="mt-1 text-xs text-[color:var(--color-faint)]">
            Actual response times from health checks
          </p>
        </div>

        <select
          value={selectedServiceId}
          onChange={(e) => setSelectedServiceId(e.target.value)}
          className="input-base w-auto py-2 text-xs"
        >
          {services.map((s) => (
            <option key={s.id} value={String(s.id)}>{s.name}</option>
          ))}
        </select>
      </div>

      {/* Metrics */}
      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-[color:var(--color-line)] bg-white/[0.02] p-4">
          <p className="text-[11px] font-medium uppercase tracking-wider text-[color:var(--color-faint)]">
            Latest
          </p>
          <p className="mt-1.5 text-2xl font-bold text-white">
            {latestRecord ? `${latestRecord.responseTimeMs} ms` : "--"}
          </p>
        </div>
        <div className="rounded-xl border border-[color:var(--color-line)] bg-white/[0.02] p-4">
          <p className="text-[11px] font-medium uppercase tracking-wider text-[color:var(--color-faint)]">
            Average
          </p>
          <p className="mt-1.5 text-2xl font-bold text-white">
            {validRecords.length > 0 ? `${averageResponseTime} ms` : "--"}
          </p>
        </div>
      </div>

      {/* Chart */}
      <div className="mt-7">
        {loading && history.length === 0 ? (
          <div className="flex h-44 items-center justify-center text-sm text-[color:var(--color-faint)]">
            Loading response-time history…
          </div>
        ) : error ? (
          <div className="flex h-44 items-center justify-center text-sm text-red-400">
            {error}
          </div>
        ) : validRecords.length === 0 ? (
          <div className="flex h-44 flex-col items-center justify-center gap-2 text-[color:var(--color-faint)]">
            <Activity size={26} />
            <p className="text-sm">No response-time records available yet.</p>
          </div>
        ) : (
          <>
            <div className="flex h-44 items-end gap-1.5 border-b border-[color:var(--color-line-strong)] pb-1">
              {validRecords.map((record, index) => {
                const height = Math.max(
                  (Number(record.responseTimeMs) / maxResponseTime) * 100,
                  3
                );
                const isDown = record.status?.toUpperCase() === "DOWN";
                return (
                  <div
                    key={record.id || `${record.checkedAt}-${index}`}
                    className="group relative flex h-full flex-1 items-end"
                  >
                    <div
                      className={`w-full rounded-t-sm transition-opacity hover:opacity-80 ${
                        isDown ? "bg-red-500/70" : "bg-blue-500/70"
                      }`}
                      style={{ height: `${height}%` }}
                    />
                    <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-lg border border-[color:var(--color-line-strong)] bg-[#0a1425] px-3 py-2 text-xs text-white shadow-xl group-hover:block">
                      <p className="font-semibold">{record.responseTimeMs} ms</p>
                      <p className="mt-0.5 text-[color:var(--color-faint)]">
                        {formatTime(record.checkedAt)}
                      </p>
                      <p className="mt-0.5">{record.status}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-2.5 flex justify-between text-xs text-[color:var(--color-faint)]">
              <span>{formatTime(validRecords[0].checkedAt)}</span>
              <span>{formatTime(latestRecord.checkedAt)}</span>
            </div>
          </>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4 text-xs text-[color:var(--color-muted)]">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-blue-500" /> Operational
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-red-500" /> Down
          </span>
        </div>
        <p className="flex items-center gap-1.5 text-xs text-[color:var(--color-faint)]">
          <RefreshCw size={11} /> Auto-refresh: 15s
        </p>
      </div>
    </div>
  );
}

export default ResponseTimeChart;
