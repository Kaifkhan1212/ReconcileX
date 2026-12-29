import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import {
  getRunSummaryApi,
  listReconciliationRunsApi,
} from "@/lib/api";
import { MATCHING_RULES } from "@/lib/matching-rules";
import {
  formatDateTimeWithYear,
  formatIndianNumber,
  formatInr,
  getOutcomeLabel,
} from "@/lib/utils";
import type { ReconciliationRunDto, RunSummaryResponse } from "@/lib/types";
import type { ActiveTab } from "@/routes/index";
import { Button } from "@/components/ui/button";
import {
  Layers,
  PlayCircle,
  RefreshCw,
  ArrowRight,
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
  const [recentRuns, setRecentRuns] = useState<ReconciliationRunDto[]>([]);
  const [totalRuns, setTotalRuns] = useState<number>(0);
  const [runsLoading, setRunsLoading] = useState(false);
  const [latestSummary, setLatestSummary] = useState<RunSummaryResponse | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);

  const loadRecentRuns = async () => {
    setRunsLoading(true);
    try {
      const res = await listReconciliationRunsApi(0, 5, token);
      setRecentRuns(res.content);
      setTotalRuns(res.totalElements);
      if (res.content.length > 0 && token) {
        setSummaryLoading(true);
        try {
          const summary = await getRunSummaryApi(res.content[0]!.id, token);
          setLatestSummary(summary);
        } catch {
          setLatestSummary(null);
        } finally {
          setSummaryLoading(false);
        }
      } else {
        setLatestSummary(null);
      }
    } catch {
      // Ignored if backend temporarily unreachable
    } finally {
      setRunsLoading(false);
    }
  };

  useEffect(() => {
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
      </div>

      {/* KPI Metric Rail */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Metric 1: Total Reconciliation Runs */}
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

        {/* Metric 2: Matching Rules */}
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center justify-between pb-2">
            <span className="text-xs font-medium text-muted-foreground">Matching Rules</span>
            <Layers className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="text-xl font-bold tracking-tight text-foreground font-mono tabular-nums">
            {formatIndianNumber(MATCHING_RULES.length)}
          </div>
          <p className="text-[11px] text-muted-foreground mt-1">
            Sequential deterministic rules in pipeline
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

      {/* Latest Run Summary */}
      <div className="rounded-xl border border-border bg-card p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-3">
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              {recentRuns[0] ? `Latest Run Summary (Run #${recentRuns[0].id})` : "Latest Run Summary"}
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Matched and unmatched INR totals from the most recent reconciliation batch
            </p>
          </div>
          {recentRuns[0] && (
            <Button
              size="sm"
              onClick={() => onNavigate("results", recentRuns[0]!.id)}
              className="h-8 text-xs font-semibold gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground shrink-0 self-start sm:self-auto"
            >
              <span>Review exceptions</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>

        {runsLoading || summaryLoading ? (
          <div className="py-4 text-xs text-muted-foreground font-mono">
            Loading latest run summary...
          </div>
        ) : latestSummary ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="rounded-lg border border-match-exact/30 bg-match-exact/5 p-3.5">
              <div className="text-[11px] font-semibold text-match-exact uppercase tracking-wide">
                Matched Value
              </div>
              <div className="text-lg font-bold tracking-tight text-match-exact font-mono tabular-nums text-right mt-1">
                {formatInr(latestSummary.matchedValue)}
              </div>
            </div>
            <div className="rounded-lg border border-match-missing/30 bg-match-missing/5 p-3.5">
              <div className="text-[11px] font-semibold text-match-missing uppercase tracking-wide">
                Unmatched Internal
              </div>
              <div className="text-lg font-bold tracking-tight text-match-missing font-mono tabular-nums text-right mt-1">
                {formatInr(latestSummary.unmatchedInternalValue)}
              </div>
            </div>
            <div className="rounded-lg border border-match-missing/30 bg-match-missing/5 p-3.5">
              <div className="text-[11px] font-semibold text-match-missing uppercase tracking-wide">
                Unmatched Bank (Cr)
              </div>
              <div className="text-lg font-bold tracking-tight text-match-missing font-mono tabular-nums text-right mt-1">
                {formatInr(latestSummary.unmatchedBankCreditValue)}
              </div>
            </div>
            <div className="rounded-lg border border-match-missing/30 bg-match-missing/5 p-3.5">
              <div className="text-[11px] font-semibold text-match-missing uppercase tracking-wide">
                Unmatched Bank (Dr)
              </div>
              <div className="text-lg font-bold tracking-tight text-match-missing font-mono tabular-nums text-right mt-1">
                {formatInr(latestSummary.unmatchedBankDebitValue)}
              </div>
            </div>
          </div>
        ) : (
          <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground">
              No reconciliation runs recorded yet. Upload bank and internal CSVs to run your first batch.
            </p>
            <Button
              size="sm"
              variant="outline"
              onClick={() => onNavigate("imports")}
              className="h-8 text-xs shrink-0 self-start sm:self-auto"
            >
              Go to File Imports
            </Button>
          </div>
        )}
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
                          #{run.id}
                        </td>
                        <td className="py-2.5 px-3 text-foreground/80">
                          Bank #{run.bankImportId} • Internal #{run.internalImportId}
                        </td>
                        <td className="py-2.5 px-3 text-muted-foreground text-[11px] tabular-nums whitespace-nowrap">
                          {formatDateTimeWithYear(run.startedAt)}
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
