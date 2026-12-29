const MAP = {
  UP:       { dot: "bg-emerald-400", pill: "border-emerald-400/25 bg-emerald-400/10 text-emerald-300" },
  DOWN:     { dot: "bg-red-400",     pill: "border-red-400/25     bg-red-400/10     text-red-300" },
  PAUSED:   { dot: "bg-yellow-400",  pill: "border-yellow-400/25  bg-yellow-400/10  text-yellow-300" },
  OPEN:     { dot: "bg-red-400",     pill: "border-red-400/25     bg-red-400/10     text-red-300" },
  RESOLVED: { dot: "bg-emerald-400", pill: "border-emerald-400/25 bg-emerald-400/10 text-emerald-300" },
  UNKNOWN:  { dot: "bg-slate-400",   pill: "border-slate-400/25   bg-slate-400/10   text-slate-300" },
};

export default function StatusBadge({ status, pulse = false }) {
  const s = String(status || "UNKNOWN").toUpperCase();
  const theme = MAP[s] || MAP.UNKNOWN;
  return (
    <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-semibold ${theme.pill}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${theme.dot} ${pulse && s === "UP" ? "animate-pulse" : ""}`} />
      {s}
    </span>
  );
}