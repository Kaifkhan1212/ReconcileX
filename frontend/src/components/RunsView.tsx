import { useState, useEffect, useRef, useCallback } from "react";
import { useAuth } from "@/lib/auth-context";
import {
  listReconciliationRunsApi,
  createReconciliationRunApi,
  getReconciliationRunApi,
  downloadReportCsvApi,
} from "@/lib/api";
import { formatIndianNumber } from "@/lib/utils";
import type { ReconciliationRunDto } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  PlayCircle,
  AlertCircle,
  CheckCircle2,
  Download,
  Eye,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  LogIn,
  Loader2,
} from "lucide-react";

interface RunsViewProps {
  initialBankImportId?: number | undefined;
  initialInternalImportId?: number | undefined;
  onViewRunResults: (runId: number) => void;
}

export function RunsView({
  initialBankImportId,
  initialInternalImportId,
  onViewRunResults,
}: RunsViewProps) {
  const { token, isAdmin, isAuthenticated, openLoginModal } = useAuth();

  const [bankImportId, setBankImportId] = useState<string>(
    initialBankImportId ? initialBankImportId.toString() : "",
  );
  const [internalImportId, setInternalImportId] = useState<string>(
    initialInternalImportId ? initialInternalImportId.toString() : "",
  );

  const [launchLoading, setLaunchLoading] = useState(false);
  const [launchError, setLaunchError] = useState<string | null>(null);
  const [activeRun, setActiveRun] = useState<ReconciliationRunDto | null>(null);

  const [runs, setRuns] = useState<ReconciliationRunDto[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRuns, setTotalRuns] = useState(0);
  const [runsLoading, setRunsLoading] = useState(false);

  const [csvDownloadingId, setCsvDownloadingId] = useState<number | null>(null);

  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopPolling = useCallback(() => {
    if (pollRef.current !== null) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  useEffect(() => () => stopPolling(), [stopPolling]);

  const loadRuns = useCallback(
    async (pageNum = 0) => {
      if (!token) return;
      setRunsLoading(true);
      try {
        const res = await listReconciliationRunsApi(pageNum, 10, token);
        setRuns(res.content);
        setPage(res.number);
        setTotalPages(res.totalPages || 1);
        setTotalRuns(res.totalElements);
      } catch {
        setRuns([]);
      } finally {
        setRunsLoading(false);
      }
    },
    [token],
  );

  useEffect(() => {
    if (token) {
      void loadRuns(0);
    }
  }, [token, loadRuns]);

  useEffect(() => {
    if (initialBankImportId) setBankImportId(initialBankImportId.toString());
    if (initialInternalImportId) setInternalImportId(initialInternalImportId.toString());
  }, [initialBankImportId, initialInternalImportId]);

  const startPollingRun = useCallback(
    (runId: number) => {
      stopPolling();
      pollRef.current = setInterval(async () => {
        if (!token) return;
        try {
          const updated = await getReconciliationRunApi(runId, token);
          setActiveRun(updated);
          if (updated.status === "COMPLETED" || updated.status === "FAILED") {
            stopPolling();
            await loadRuns(0);
          }
        } catch {
          // Ignore transient network errors during polling
        }
      }, 4000);
    },
    [token, stopPolling, loadRuns],
  );

  const handleLaunchRun = async (e: React.FormEvent) => {
    e.preventDefault();
    const bId = parseInt(bankImportId, 10);
    const iId = parseInt(internalImportId, 10);
    if (isNaN(bId) || isNaN(iId) || bId <= 0 || iId <= 0) {
      setLaunchError("Please enter valid positive Bank and Internal Import IDs.");
      return;
    }

    setLaunchLoading(true);
    setLaunchError(null);
    setActiveRun(null);
    stopPolling();

    try {
      const run = await createReconciliationRunApi(bId, iId, token);
      setActiveRun(run);
      setLaunchLoading(false);
      await loadRuns(0);
      startPollingRun(run.id);
    } catch (err: unknown) {
      setLaunchError(err instanceof Error ? err.message : "Failed to execute reconciliation run");
      setLaunchLoading(false);
    }
  };

  const handleDownloadCsv = async (runId: number) => {
    setCsvDownloadingId(runId);
    try {
      const blob = await downloadReportCsvApi(runId, token);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `reconciliation-run-${runId}-report.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to download report");
    } finally {
      setCsvDownloadingId(null);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="space-y-6 max-w-3xl mx-auto py-4">
        <div className="rounded-xl border border-border bg-card p-8 text-center space-y-4">
          <div className="h-10 w-10 rounded-xl bg-secondary border border-border mx-auto flex items-center justify-center text-foreground">
            <PlayCircle className="h-5 w-5" />
          </div>
          <div className="space-y-1.5">
            <h1 className="font-serif italic text-2xl font-normal text-foreground">
              Sign In to View Reconciliation Runs
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
              Execution history and multi-pass matching runs require an authenticated session.
              Sign in with your credentials to view historical runs or start a new match.
            </p>
          </div>
          <Button
            onClick={openLoginModal}
            className="rounded-full h-9 px-6 text-xs font-semibold gap-2 bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            <LogIn className="h-3.5 w-3.5" />
            <span>Sign In to ReconcileX</span>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border pb-4">
        <div className="space-y-1">
          <h1 className="font-serif italic text-2xl sm:text-3xl font-normal tracking-tight text-foreground">
            Matching Batches
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Run deterministic matching across uploaded bank and ledger files and inspect batch history.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => void loadRuns(page)}
          disabled={runsLoading}
          className="h-8 text-xs font-medium gap-1.5 bg-card text-foreground self-start sm:self-auto"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${runsLoading ? "animate-spin" : ""}`} />
          <span>Refresh Runs</span>
        </Button>
      </div>

      {/* Trigger Run Section (ADMIN ONLY) */}
      {isAdmin && (
        <div className="rounded-xl border border-border bg-card p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div className="flex items-center gap-2.5">
              <div className="h-7 w-7 rounded-lg bg-secondary border border-border flex items-center justify-center text-foreground">
                <PlayCircle className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-foreground">Trigger Multi-Pass Matching Run</h2>
                <span className="text-[11px] text-muted-foreground">Sequential deterministic rules pipeline</span>
              </div>
            </div>
          </div>

          <form onSubmit={(e) => void handleLaunchRun(e)} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <div className="sm:col-span-4 space-y-1.5">
              <Label htmlFor="bank-import-id" className="text-xs font-medium text-foreground">
                Bank Import ID
              </Label>
              <Input
                id="bank-import-id"
                type="number"
                min="1"
                placeholder="e.g. 1"
                value={bankImportId}
                onChange={(e) => setBankImportId(e.target.value)}
                disabled={launchLoading || activeRun?.status === "RUNNING"}
                className="h-9 font-mono text-xs bg-background border-input text-foreground"
                required
              />
            </div>

            <div className="sm:col-span-4 space-y-1.5">
              <Label htmlFor="internal-import-id" className="text-xs font-medium text-foreground">
                Internal Import ID
              </Label>
              <Input
                id="internal-import-id"
                type="number"
                min="1"
                placeholder="e.g. 2"
                value={internalImportId}
                onChange={(e) => setInternalImportId(e.target.value)}
                disabled={launchLoading || activeRun?.status === "RUNNING"}
                className="h-9 font-mono text-xs bg-background border-input text-foreground"
                required
              />
            </div>

            <div className="sm:col-span-4">
              <Button
                type="submit"
                disabled={launchLoading || activeRun?.status === "RUNNING"}
                className="w-full h-9 text-xs font-semibold gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                {launchLoading ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Dispatching...</span>
                  </>
                ) : activeRun?.status === "RUNNING" ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Matching #{formatIndianNumber(activeRun.id)}…</span>
                  </>
                ) : (
                  <>
                    <PlayCircle className="h-3.5 w-3.5" />
                    <span>Execute Matching</span>
                  </>
                )}
              </Button>
            </div>
          </form>

          {launchError && (
            <div className="flex items-center gap-2 p-3 text-xs rounded-lg bg-match-missing/10 text-match-missing border border-match-missing/25">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{launchError}</span>
            </div>
          )}

          {activeRun && (
            <div
              className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-lg border text-xs ${activeRun.status === "COMPLETED"
                  ? "border-border bg-secondary/70 text-foreground"
                  : activeRun.status === "FAILED"
                    ? "border-match-missing/30 bg-match-missing/10 text-match-missing"
                    : "border-border bg-accent/50 text-foreground"
                }`}
            >
              <div className="flex items-center gap-2">
                {activeRun.status === "COMPLETED" ? (
                  <CheckCircle2 className="h-4 w-4 text-match-exact shrink-0" />
                ) : activeRun.status === "FAILED" ? (
                  <AlertCircle className="h-4 w-4 text-match-missing shrink-0" />
                ) : (
                  <Loader2 className="h-4 w-4 text-foreground shrink-0 animate-spin" />
                )}
                <span>
                  {activeRun.status === "RUNNING"
                    ? `Run #${formatIndianNumber(activeRun.id)} is matching ${bankImportId ? `Bank #${bankImportId}` : ""} + ${internalImportId ? `Internal #${internalImportId}` : ""}… Results update automatically.`
                    : activeRun.status === "COMPLETED"
                      ? `Run #${formatIndianNumber(activeRun.id)} completed successfully.`
                      : `Run #${formatIndianNumber(activeRun.id)} failed. Check logs or try again.`}
                </span>
              </div>
              {activeRun.status === "COMPLETED" && (
                <Button
                  size="sm"
                  onClick={() => onViewRunResults(activeRun.id)}
                  className="h-7 text-xs bg-primary hover:bg-primary/90 text-primary-foreground gap-1 shrink-0"
                >
                  <Eye className="h-3 w-3" />
                  <span>Inspect Results</span>
                </Button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Runs Table */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              All Reconciliation Runs ({formatIndianNumber(totalRuns)})
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Chronological ledger of executed batch runs
            </p>
          </div>
        </div>

        <div>
          {runsLoading ? (
            <div className="p-8 text-center text-xs text-muted-foreground font-mono">
              Loading reconciliation runs...
            </div>
          ) : runs.length === 0 ? (
            <div className="p-8 text-center text-xs text-muted-foreground">
              No reconciliation runs found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border bg-secondary/60 text-muted-foreground font-mono text-[11px]">
                    <th className="py-2.5 px-3 font-semibold">RUN ID</th>
                    <th className="py-2.5 px-3 font-semibold">DATA SOURCES</th>
                    <th className="py-2.5 px-3 font-semibold">STATUS</th>
                    <th className="py-2.5 px-3 font-semibold">STARTED AT</th>
                    <th className="py-2.5 px-3 font-semibold">COMPLETED AT</th>
                    <th className="py-2.5 px-3 font-semibold text-right">ACTIONS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border font-mono text-xs">
                  {runs.map((run) => (
                    <tr key={run.id} className="hover:bg-secondary/40 transition-colors">
                      <td className="py-3 px-3 font-semibold text-foreground tabular-nums">
                        #{formatIndianNumber(run.id)}
                      </td>
                      <td className="py-3 px-3 text-muted-foreground">
                        Bank <span className="text-foreground font-medium">#{formatIndianNumber(run.bankImportId)}</span> + Internal{" "}
                        <span className="text-foreground font-medium">#{formatIndianNumber(run.internalImportId)}</span>
                      </td>
                      <td className="py-3 px-3 font-sans">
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
                      <td className="py-3 px-3 text-muted-foreground tabular-nums text-[11px]">
                        {new Date(run.startedAt).toLocaleString("en-IN", {
                          month: "short",
                          day: "2-digit",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>
                      <td className="py-3 px-3 text-muted-foreground tabular-nums text-[11px]">
                        {run.completedAt
                          ? new Date(run.completedAt).toLocaleString("en-IN", {
                            month: "short",
                            day: "2-digit",
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                          : "—"}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 px-2 text-xs text-foreground hover:bg-secondary gap-1"
                            onClick={() => onViewRunResults(run.id)}
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>Results</span>
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={csvDownloadingId === run.id}
                            className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground gap-1"
                            onClick={() => void handleDownloadCsv(run.id)}
                            title="Download official CSV report"
                          >
                            <Download
                              className={`h-3.5 w-3.5 ${csvDownloadingId === run.id ? "animate-bounce" : ""
                                }`}
                            />
                            <span>CSV</span>
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between p-3 border-t border-border text-xs text-muted-foreground font-mono bg-secondary/40">
              <span>
                Page {formatIndianNumber(page + 1)} of {formatIndianNumber(totalPages)} ({formatIndianNumber(totalRuns)} runs)
              </span>
              <div className="flex items-center gap-1.5">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page === 0 || runsLoading}
                  onClick={() => void loadRuns(page - 1)}
                  className="h-7 w-7 p-0 bg-card text-foreground"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages - 1 || runsLoading}
                  onClick={() => void loadRuns(page + 1)}
                  className="h-7 w-7 p-0 bg-card text-foreground"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
