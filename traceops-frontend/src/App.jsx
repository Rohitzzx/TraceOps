
import { useState, useEffect } from "react";

import Login from "./Login";
import Services from "./Services";
import Incidents from "./Incidents";
import HealthHistory from "./HealthHistory";
import UptimeReports from "./UptimeReports";
import ResponseTimeChart from "./ResponseTimeChart";
import SettingsPage from "./Settings";
import SignUp from "./SignUp";
import api from "./api";
import StatusBadge from "./components/StatusBadge";

import {
  Activity,
  LayoutDashboard,
  Server,
  AlertTriangle,
  Clock,
  Settings,
  LogOut,
  Bell,
  Plus,
  ArrowUpRight,
  CheckCircle2,
  XCircle,
  MoreHorizontal,
  Zap,
  Menu,
  X,
  ShieldCheck,
  BarChart3,
} from "lucide-react";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    !!localStorage.getItem("token") ||
    !!localStorage.getItem("jwtToken") ||
    !!localStorage.getItem("accessToken")
  );

  const [activePage, setActivePage] = useState("Dashboard");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [authPage, setAuthPage] = useState("login");

  const [dashboard, setDashboard] = useState({
    totalServices: 0,
    upServices: 0,
    downServices: 0,
    pausedServices: 0,
    openIncidents: 0,
    overallUptimePercentage: 0,
  });

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState("");

  const email = localStorage.getItem("email") || "";
  const role = localStorage.getItem("role") || "USER";
  const displayName = email ? email.split("@")[0] : "User";

  const navigation = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Services", icon: Server },
    { name: "Incidents", icon: AlertTriangle },
    { name: "Health History", icon: Clock },
    { name: "Uptime Reports", icon: BarChart3 },
  ];

  const handleLogin = () => {
    setIsAuthenticated(true);
    setActivePage("Dashboard");
    setLoading(true);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("jwtToken");
    localStorage.removeItem("accessToken");
    localStorage.removeItem("email");
    localStorage.removeItem("role");

    setIsAuthenticated(false);
    setAuthPage("login");
    setActivePage("Dashboard");
    setMobileMenu(false);
    setServices([]);
    setLoading(true);
    setDashboardError("");

    setDashboard({
      totalServices: 0,
      upServices: 0,
      downServices: 0,
      pausedServices: 0,
      openIncidents: 0,
      overallUptimePercentage: 0,
    });
  };

  useEffect(() => {
    if (!isAuthenticated) return;

    let isMounted = true;

    const fetchDashboardData = async () => {
      try {
        const [summaryResponse, servicesResponse] = await Promise.all([
          api.get("/dashboard/summary"),
          api.get("/services"),
        ]);

        if (!isMounted) return;

        setDashboard(summaryResponse.data);

        const serviceData = servicesResponse.data;

        setServices(
          Array.isArray(serviceData)
            ? serviceData
            : Array.isArray(serviceData.content)
              ? serviceData.content
              : []
        );

        setDashboardError("");
      } catch (error) {
        console.error("Unable to fetch dashboard data:", error);

        if (isMounted) {
          setDashboardError(
            error.response?.status === 401
              ? "Your session has expired. Please log in again."
              : "Unable to load dashboard data. Please check your backend connection."
          );

          if (error.response?.status === 401) {
            handleLogout();
          }
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchDashboardData();

    const interval = setInterval(fetchDashboardData, 15000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return authPage === "signup" ? (
      <SignUp
        onRegister={handleLogin}
        onShowLogin={() => setAuthPage("login")}
      />
    ) : (
      <Login
        onLogin={handleLogin}
        onShowSignUp={() => setAuthPage("signup")}
      />
    );
  }

  const openIncidentCount = dashboard.openIncidents;
  const uptime = Number(dashboard.overallUptimePercentage || 0);

  const stats = [
    {
      title: "Total Services",
      value: dashboard.totalServices,
      detail: "Monitored services",
      icon: Server,
      color: "blue",
    },
    {
      title: "Services UP",
      value: dashboard.upServices,
      detail:
        dashboard.totalServices > 0
          ? `${(
              (dashboard.upServices / dashboard.totalServices) *
              100
            ).toFixed(1)}% of total services`
          : "No services available",
      icon: CheckCircle2,
      color: "green",
    },
    {
      title: "Services DOWN",
      value: dashboard.downServices,
      detail: "Require attention",
      icon: XCircle,
      color: "red",
    },
    {
      title: "Open Incidents",
      value: openIncidentCount,
      detail: "Need resolution",
      icon: AlertTriangle,
      color: "orange",
    },
  ];

  const colors = {
    blue: "bg-blue-500/10 text-blue-400",
    green: "bg-emerald-500/10 text-emerald-400",
    red: "bg-red-500/10 text-red-400",
    orange: "bg-orange-500/10 text-orange-400",
  };

  const getServiceStatus = (service) => {
    if (
      service.monitoringEnabled === false ||
      service.status?.toUpperCase() === "PAUSED"
    ) {
      return "PAUSED";
    }

    return service.status?.toUpperCase() || "UNKNOWN";
  };

  const formatResponseTime = (responseTimeMs) => {
    if (responseTimeMs === null || responseTimeMs === undefined) {
      return "--";
    }

    return `${responseTimeMs} ms`;
  };

  return (
    <div className="min-h-screen bg-[#090e1a] text-slate-200">

      {/* Mobile overlay */}
      {mobileMenu && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileMenu(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-800 bg-[#0a1424] transition-transform duration-300 ${
          mobileMenu ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div className="flex h-20 items-center justify-between border-b border-slate-800 px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 shadow-lg shadow-blue-600/30">
              <Activity size={22} className="text-white" />
            </div>

            <div>
              <h1 className="text-lg font-bold tracking-tight text-white">
                Trace<span className="text-blue-400">Ops</span>
              </h1>
              <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-slate-500">
                Monitoring Platform
              </p>
            </div>
          </div>

          <button
            className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
            onClick={() => setMobileMenu(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-3 py-5">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
            Workspace
          </p>

          <nav className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = activePage === item.name;

              return (
                <button
                  key={item.name}
                  onClick={() => {
                    setActivePage(item.name);
                    setMobileMenu(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-blue-500/15 text-white ring-1 ring-blue-500/30"
                      : "text-slate-400 hover:bg-white/[0.05] hover:text-white"
                  }`}
                >
                  <Icon
                    size={18}
                    className={active ? "text-blue-400" : ""}
                  />

                  {item.name}

                  {item.name === "Incidents" &&
                    openIncidentCount > 0 && (
                      <span className="ml-auto rounded-full border border-red-400/25 bg-red-500/10 px-2 py-0.5 text-[10px] font-semibold text-red-300">
                        {openIncidentCount}
                      </span>
                    )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar bottom */}
        <div className="mt-auto space-y-1 border-t border-slate-800 p-3">
          <button
            onClick={() => {
              setActivePage("Settings");
              setMobileMenu(false);
            }}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
              activePage === "Settings"
                ? "bg-blue-500/15 text-white ring-1 ring-blue-500/30"
                : "text-slate-400 hover:bg-white/[0.05] hover:text-white"
            }`}
          >
            <Settings size={18} />
            Settings
          </button>

          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-400 transition-colors hover:bg-red-500/10 hover:text-red-300"
          >
            <LogOut size={18} />
            Logout
          </button>

          <div className="mt-3 flex items-center gap-3 rounded-xl border border-slate-800 bg-white/[0.03] p-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-sm font-bold text-white">
              {displayName.charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">
                {displayName}
              </p>
              <p className="text-[11px] text-slate-500">
                {role === "ADMIN" ? "Administrator" : "User"}
              </p>
            </div>

            <ShieldCheck
              size={16}
              className={`ml-auto shrink-0 ${
                role === "ADMIN" ? "text-emerald-400" : "text-slate-500"
              }`}
            />
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="relative min-h-screen lg:ml-64">

        {/* Header */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-800 bg-[#080f1e]/90 px-4 backdrop-blur-xl sm:px-8">
          <div className="flex items-center gap-3">
            <button
              className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white lg:hidden"
              onClick={() => setMobileMenu(true)}
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>

            <p className="text-sm font-medium text-slate-400">
              TraceOps
              <span className="mx-2 text-slate-600">/</span>
              <span className="text-white">{activePage}</span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setActivePage("Incidents")}
              className="relative rounded-xl border border-slate-700 bg-white/[0.03] p-2.5 text-slate-400 transition hover:border-blue-400/30 hover:bg-blue-500/10 hover:text-blue-300"
              aria-label="Notifications"
            >
              <Bell size={18} />

              {openIncidentCount > 0 && (
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]" />
              )}
            </button>

            <div className="hidden items-center gap-2 rounded-xl border border-emerald-400/20 bg-emerald-500/[0.06] px-3 py-2 text-xs font-medium text-emerald-300 sm:flex">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              Monitoring Active
            </div>
          </div>
        </header>

        {/* Page content */}
        {activePage === "Services" ? (
          <div key="services" className="page-enter p-4 sm:p-8">
            <Services />
          </div>
        ) : activePage === "Incidents" ? (
          <div key="incidents" className="page-enter p-4 sm:p-8">
            <Incidents />
          </div>
        ) : activePage === "Health History" ? (
          <div key="history" className="page-enter p-4 sm:p-8">
            <HealthHistory />
          </div>
        ) : activePage === "Uptime Reports" ? (
          <div key="reports" className="page-enter p-4 sm:p-8">
            <UptimeReports services={services} />
          </div>
        ) : activePage === "Settings" ? (
          <div key="settings" className="page-enter p-4 sm:p-8">
            <SettingsPage
              email={email}
              role={role}
              onLogout={handleLogout}
            />
          </div>
        ) : (

          /* Dashboard */
          <div
            key="dashboard"
            className="page-enter space-y-6 bg-[#090e1a] p-4 sm:p-8"
          >

            {/* Welcome */}
            <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-blue-500/25 bg-blue-500/[0.08] px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-blue-300">
                  <Activity size={12} />
                  Infrastructure Overview
                </div>

                <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  Welcome back, {displayName}
                  <span className="ml-2">👋</span>
                </h1>

                <p className="mt-1.5 text-sm text-slate-400">
                  Here's what's happening with your services today.
                </p>
              </div>

              {role === "ADMIN" && (
                <button
                  onClick={() => setActivePage("Services")}
                  className="btn-primary"
                >
                  <Plus size={17} />
                  Add Service
                </button>
              )}
            </section>

            {dashboardError && (
              <div className="rounded-xl border border-red-500/25 bg-red-500/[0.08] p-4 text-sm text-red-300">
                {dashboardError}
              </div>
            )}

            {/* Statistics */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((stat) => {
                const Icon = stat.icon;

                return (
                  <div
                    key={stat.title}
                    className="rounded-2xl border border-slate-800 bg-[#111c2e] p-5 shadow-lg shadow-black/10 transition duration-200 hover:-translate-y-1 hover:border-slate-700 hover:bg-[#142137]"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-slate-400">
                        {stat.title}
                      </p>

                      <div className={`rounded-xl p-2.5 ${colors[stat.color]}`}>
                        <Icon size={18} />
                      </div>
                    </div>

                    <p className="mt-5 text-3xl font-bold tracking-tight text-white">
                      {loading ? "--" : stat.value}
                    </p>

                    <p className="mt-1.5 text-xs text-slate-500">
                      {stat.detail}
                    </p>
                  </div>
                );
              })}
            </section>

            {/* Response time and uptime */}
            <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
              <div className="rounded-2xl border border-slate-800 bg-[#111c2e] p-2 shadow-lg shadow-black/10 xl:col-span-2">
                <ResponseTimeChart services={services} />
              </div>

              <div className="rounded-2xl border border-slate-800 bg-[#111c2e] p-6 shadow-lg shadow-black/10">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-white">
                      Overall Uptime
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                      Historical service availability
                    </p>
                  </div>

                  <div className="rounded-xl bg-emerald-500/10 p-2.5 text-emerald-400">
                    <Activity size={18} />
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-center">
                  <div
                    className="relative flex h-40 w-40 items-center justify-center rounded-full"
                    style={{
                      background: `conic-gradient(#14b8a6 ${Math.min(
                        Math.max(uptime, 0),
                        100
                      )}%, rgba(51,65,85,0.45) 0)`,
                    }}
                  >
                    <div className="flex h-32 w-32 flex-col items-center justify-center rounded-full border border-slate-700 bg-[#0b1425]">
                      <p className="text-2xl font-bold text-white">
                        {loading ? "--" : `${uptime.toFixed(2)}%`}
                      </p>

                      <p className="mt-0.5 text-[11px] text-slate-500">
                        Availability
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 space-y-3">
                  {[
                    {
                      label: "Operational",
                      color: "bg-emerald-400",
                      value: dashboard.upServices,
                    },
                    {
                      label: "Down",
                      color: "bg-red-400",
                      value: dashboard.downServices,
                    },
                    {
                      label: "Paused",
                      color: "bg-yellow-400",
                      value: dashboard.pausedServices,
                    },
                  ].map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between text-sm"
                    >
                      <span className="flex items-center gap-2 text-slate-400">
                        <span className={`h-2 w-2 rounded-full ${row.color}`} />
                        {row.label}
                      </span>

                      <span className="font-semibold text-white">
                        {loading ? "--" : row.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Monitored Services */}
            <section className="overflow-hidden rounded-2xl border border-slate-800 bg-[#111c2e] shadow-lg shadow-black/10">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 p-5 sm:p-6">
                <div>
                  <div className="flex items-center gap-2">
                    <Server size={17} className="text-blue-400" />
                    <h3 className="font-semibold text-white">
                      Monitored Services
                    </h3>
                  </div>

                  <p className="mt-1.5 text-xs text-slate-500">
                    Current health status of your applications
                  </p>
                </div>

                <button
                  onClick={() => setActivePage("Services")}
                  className="btn-ghost text-blue-400 hover:text-blue-300"
                >
                  View all <ArrowUpRight size={15} />
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead className="bg-white/[0.02] text-[11px] uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-5 py-3.5 font-semibold">Service</th>
                      <th className="px-5 py-3.5 font-semibold">Environment</th>
                      <th className="px-5 py-3.5 font-semibold">Response</th>
                      <th className="px-5 py-3.5 font-semibold">Status</th>
                      <th className="px-5 py-3.5 font-semibold">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-800">
                    {loading ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-5 py-12 text-center text-slate-500"
                        >
                          Loading monitored services…
                        </td>
                      </tr>
                    ) : services.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-5 py-12 text-center text-slate-500"
                        >
                          No monitored services found.
                        </td>
                      </tr>
                    ) : (
                      services.slice(0, 5).map((service) => {
                        const status = getServiceStatus(service);

                        return (
                          <tr
                            key={service.id}
                            className="transition-colors hover:bg-white/[0.025]"
                          >
                            <td className="px-5 py-3.5">
                              <p className="font-medium text-slate-200">
                                {service.name}
                              </p>

                              <p className="mt-0.5 max-w-[240px] truncate text-xs text-slate-500">
                                {service.url}
                              </p>
                            </td>

                            <td className="px-5 py-3.5">
                              <span className="rounded-lg border border-slate-700 bg-white/[0.03] px-2.5 py-1 text-[11px] font-medium text-slate-400">
                                {service.environment || "--"}
                              </span>
                            </td>

                            <td className="px-5 py-3.5 font-medium text-slate-300">
                              {formatResponseTime(service.responseTimeMs)}
                            </td>

                            <td className="px-5 py-3.5">
                              <StatusBadge status={status} pulse />
                            </td>

                            <td className="px-5 py-3.5">
                              <button
                                onClick={() => setActivePage("Services")}
                                className="rounded-lg p-2 text-slate-500 transition hover:bg-blue-500/10 hover:text-blue-400"
                                aria-label="View service"
                              >
                                <MoreHorizontal size={18} />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Recent Incidents */}
            <section className="rounded-2xl border border-slate-800 bg-[#111c2e] p-5 shadow-lg shadow-black/10 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="rounded-xl border border-red-400/20 bg-red-500/10 p-3 text-red-400">
                    <AlertTriangle size={20} />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-white">
                      {loading ? "--" : openIncidentCount} Open Incidents
                    </p>

                    <p className="mt-0.5 text-xs text-slate-500">
                      View incident records and resolve service interruptions.
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setActivePage("Incidents")}
                  className="btn-secondary"
                >
                  Manage Incidents
                </button>
              </div>
            </section>

            {/* Footer */}
            <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-6 text-xs text-slate-500">
              <p>
                © {new Date().getFullYear()} TraceOps. Application Monitoring Platform.
              </p>

              <p className="flex items-center gap-1.5">
                <Zap size={13} className="text-blue-400" />
                Built with Spring Boot & React
              </p>
            </footer>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
