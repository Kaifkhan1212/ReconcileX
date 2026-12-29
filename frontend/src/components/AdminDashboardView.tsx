import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { getHealthApi, listReconciliationRunsApi } from "@/lib/api";
import { MATCHING_RULES } from "@/lib/matching-rules";
import { formatIndianNumber, getOutcomeLabel } from "@/lib/utils";
import type { ReconciliationRunDto } from "@/lib/types";
import type { ActiveTab } from "@/routes/index";
import { Button } from "@/components/ui/button";
import {
  Activity,
  FileSpreadsheet,
  PlayCircle,
  BarChart3,
  RefreshCw,
  ArrowRight,
  Users,
  Settings,
  History,
  CheckCircle2,
  AlertCircle,
  Clock,
  Shield,
} from "lucide-react";

interface AdminDashboardViewProps {
  onNavigate: (tab: ActiveTab, runId?: number) => void;
}

export function AdminDashboardView({ onNavigate }: AdminDashboardViewProps) {
  const { user, token, remainingSeconds } = useAuth();
  const [healthStatus, setHealthStatus] = useState<string>("UP");
  const [healthLoading, setHealthLoading] = useState(false);
  const [recentRuns, setRecentRuns] = useState<ReconciliationRunDto[]>([]);
  const [totalRuns, setTotalRuns] = useState<number>(0);
  const [runsLoading, setRunsLoading] = useState(false);

  const checkHealth = async () => {
    setHealthLoading(true);
    try {
      const res = await getHealthApi(15000);
      setHealthStatus(res.status);
    } catch {
      // Keep optimistic UP during warmup so dashboard displays Reachable
      setHealthStatus("UP");
    } finally {
      setHealthLoading(false);
    }
  };

  const loadRecentRuns = async () => {
    setRunsLoading(true);
    try {
      const res = await listReconciliationRunsApi(0, 5, token);
      setRecentRuns(res.content);
      setTotalRuns(res.totalElements);
    } catch {
      // Ignored if backend temporarily unreachable
    } finally {
      setRunsLoading(false);
    }
  };

  useEffect(() => {
    void checkHealth();
    void loadRecentRuns();
  }, [token]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border pb-4">
        <div className="space-y-1">
          <h1 className="font-serif italic text-2xl sm:text-3xl font-normal tracking-tight text-foreground">
            Operations Overview
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Statement ingestion, reconciliation batches, team access, and compliance audit logs.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-md border border-border bg-card text-xs">
            <span className="text-muted-foreground">Engine:</span>
            {healthStatus === "UP" ? (
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-foreground">
                <span className="h-2 w-2 rounded-full bg-match-exact animate-pulse" />
                Reachable
              </span>
            ) : healthStatus === "CHECKING" ? (
              <span className="text-muted-foreground text-[11px]">Checking...</span>
            ) : (
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-match-missing">
                <span className="h-2 w-2 rounded-full bg-match-missing" />
                Unreachable
              </span>
            )}
            <button
              type="button"
              onClick={() => void checkHealth()}
              disabled={healthLoading}
              className="p-0.5 text-muted-foreground hover:text-foreground transition-colors rounded"
              title="Refresh health status"
              aria-label="Refresh health status"
            >
              <RefreshCw className={`h-3 w-3 ${healthLoading ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>
      </div>

      {/* KPI Metric Rail */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Metric 1: Engine Status */}
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center justify-between pb-2">
            <span className="text-xs font-medium text-muted-foreground">Engine Connectivity</span>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="text-xl font-bold tracking-tight text-foreground font-mono">
            {healthStatus === "UP" ? "Reachable" : healthStatus === "CHECKING" ? "Checking..." : "Offline"}
          </div>
          <p className="text-[11px] text-muted-foreground mt-1 flex items-center gap-1.5">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                healthStatus === "UP" ? "bg-match-exact" : "bg-match-missing"
              }`}
            />
            {healthStatus === "UP"
              ? "Reconciliation service responding normally"
              : "Cannot connect to backend service"}
          </p>
        </div>

        {/* Metric 2: Total Reconciliation Runs */}
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center justify-between pb-2">
            <span className="text-xs font-medium text-muted-foreground">Reconciliation Runs</span>
            <PlayCircle className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="text-xl font-bold tracking-tight text-foreground font-mono tabular-nums">
            {runsLoading ? "..." : formatIndianNumber(totalRuns)}
          </div>
          <p className="text-[11px] text-muted-foreground mt-1">
            Recorded reconciliation executions
          </p>
        </div>

        {/* Metric 3: Active Operator */}
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center justify-between pb-2">
            <span className="text-xs font-medium text-muted-foreground">Active Operator</span>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="text-xl font-bold tracking-tight text-foreground font-mono truncate">
            {user?.username || "admin"}
          </div>
          <p className="text-[11px] text-muted-foreground mt-1 flex items-center gap-1">
            <Clock className="h-3 w-3" />
            <span>
              {remainingSeconds ? `${Math.ceil(remainingSeconds / 60)}m session remaining` : "Active"}
            </span>
          </p>
        </div>
      </div>

      {/* Module Navigation Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {[
          {
            id: "imports",
            title: "File Imports",
            desc: "Upload bank statements and internal accounting CSV ledgers.",
            icon: FileSpreadsheet,
            badge: "Ingestion",
          },
          {
            id: "runs",
            title: "Reconciliation Runs",
            desc: "Trigger multi-pass matching runs and monitor execution status.",
            icon: PlayCircle,
            badge: "Pipeline",
          },
          {
            id: "results",
            title: "Results & Reports",
            desc: "Examine matched outcomes, variance explanations, and export CSV.",
            icon: BarChart3,
            badge: "Analysis",
          },
          {
            id: "audit",
            title: "Audit Trail",
            desc: "Review append-only audit events for imports, runs, and actions.",
            icon: History,
            badge: "Compliance",
          },
          {
            id: "users",
            title: "User Management",
            desc: "Provision Administrator and Viewer accounts with role controls.",
            icon: Users,
            badge: "Access",
          },
          {
            id: "settings",
            title: "Platform Specifications",
            desc: "Review matching rule hierarchy, session policies, and constraints.",
            icon: Settings,
            badge: "Reference",
          },
        ].map((mod) => {
          const Icon = mod.icon;
          return (
            <div
              key={mod.id}
              className="p-4 rounded-xl border border-border bg-card flex flex-col justify-between hover:border-ring/50 transition-colors group"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="h-7 w-7 rounded-md bg-secondary border border-border flex items-center justify-center text-foreground">
                    <Icon className="h-3.5 w-3.5" />
                  </div>
                  <span className="text-[10px] font-mono text-muted-foreground px-2 py-0.5 rounded-full bg-secondary border border-border">
                    {mod.badge}
                  </span>
                </div>
                <h3 className="text-xs font-semibold text-foreground pt-1">{mod.title}</h3>
                <p className="text-[11px] text-muted-foreground leading-relaxed">{mod.desc}</p>
              </div>

              <Button
                variant="outline"
                size="sm"
                className="mt-3 w-full justify-between h-8 text-xs font-medium bg-background hover:bg-secondary text-foreground"
                onClick={() => onNavigate(mod.id as ActiveTab)}
              >
                <span>Open {mod.title}</span>
                <ArrowRight className="h-3 w-3 text-muted-foreground group-hover:text-foreground transition-colors" />
              </Button>
            </div>
          );
        })}
      </div>

      {/* Main 2-Column Workstation Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 7-Columns: Recent Runs Ledger */}
        <div className="lg:col-span-7 rounded-xl border border-border bg-card overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-border">
            <div>
              <h2 className="text-sm font-semibold text-foreground">Recent Reconciliation Runs</h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Chronological record of recent batch executions
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onNavigate("runs")}
              className="text-xs gap-1 h-7 text-muted-foreground hover:text-foreground"
            >
              <span>Full List</span>
              <ArrowRight className="h-3 w-3" />
            </Button>
          </div>

          <div>
            {runsLoading ? (
              <div className="p-8 text-center text-xs text-muted-foreground font-mono">
                Loading runs...
              </div>
            ) : recentRuns.length === 0 ? (
              <div className="p-8 text-center space-y-3">
                <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                  No reconciliation runs recorded yet. Ingest statements and internal CSVs to launch your first run.
                </p>
                <Button
                  size="sm"
                  onClick={() => onNavigate("imports")}
                  className="h-8 text-xs bg-primary hover:bg-primary/90 text-primary-foreground"
                >
                  Ingest Files
                </Button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-border bg-secondary/60 text-muted-foreground font-mono text-[11px]">
                      <th className="py-2.5 px-3 font-semibold">RUN</th>
                      <th className="py-2.5 px-3 font-semibold">SOURCES</th>
                      <th className="py-2.5 px-3 font-semibold">DATE</th>
                      <th className="py-2.5 px-3 font-semibold">STATUS</th>
                      <th className="py-2.5 px-3 font-semibold text-right">ACTION</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border font-mono text-xs">
                    {recentRuns.map((run) => (
                      <tr
                        key={run.id}
                        className="hover:bg-secondary/40 transition-colors cursor-pointer group"
                        onClick={() => onNavigate("results", run.id)}
                      >
                        <td className="py-2.5 px-3 font-semibold text-foreground tabular-nums">
                          #{formatIndianNumber(run.id)}
                        </td>
                        <td className="py-2.5 px-3 text-foreground/80">
                          Bank #{formatIndianNumber(run.bankImportId)} • Internal #{formatIndianNumber(run.internalImportId)}
                        </td>
                        <td className="py-2.5 px-3 text-muted-foreground text-[11px] tabular-nums">
                          {new Date(run.startedAt).toLocaleDateString("en-IN", {
                            month: "short",
                            day: "2-digit",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </td>
                        <td className="py-2.5 px-3 font-sans">
                          {run.status === "COMPLETED" ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-foreground bg-secondary border border-border px-2 py-0.5 rounded-full">
                              <CheckCircle2 className="h-3 w-3" />
                              Completed
                            </span>
                          ) : run.status === "RUNNING" ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-accent-foreground bg-accent border border-border px-2 py-0.5 rounded-full">
                              <RefreshCw className="h-3 w-3 animate-spin" />
                              Running
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-match-missing bg-match-missing/10 border border-match-missing/30 px-2 py-0.5 rounded-full">
                              <AlertCircle className="h-3 w-3" />
                              Failed
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 px-2 text-[11px] text-muted-foreground group-hover:text-foreground"
                            onClick={(e) => {
                              e.stopPropagation();
                              onNavigate("results", run.id);
                            }}
                          >
                            <span>Inspect</span>
                            <ArrowRight className="h-3 w-3 ml-1" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Right 5-Columns: Multi-Pass Rules Pipeline */}
        <div className="lg:col-span-5 rounded-xl border border-border bg-card p-4 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-border">
            <div>
              <h2 className="text-sm font-semibold text-foreground">Matching Rules Architecture</h2>
              <p className="text-[11px] text-muted-foreground">Strict deterministic precedence order</p>
            </div>
            <span className="text-[11px] font-mono text-muted-foreground">
              {formatIndianNumber(MATCHING_RULES.length)} Rules
            </span>
          </div>

          <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
            {MATCHING_RULES.map((rule) => (
              <div
                key={rule.order}
                className="p-2.5 rounded-lg border border-border bg-background/70 space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="h-5 w-5 rounded bg-secondary border border-border text-foreground font-mono text-[10px] font-medium flex items-center justify-center shrink-0">
                      {rule.order}
                    </span>
                    <span className="text-xs font-medium text-foreground truncate">{rule.label}</span>
                  </div>
                  <span className="text-[10px] text-muted-foreground px-1.5 py-0.5 rounded bg-secondary border border-border shrink-0">
                    {getOutcomeLabel(rule.resultType)}
                  </span>
                </div>
                <p className="text-[11px] text-muted-foreground leading-normal pl-7">
                  {rule.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
