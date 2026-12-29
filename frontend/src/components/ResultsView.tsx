import { useState, useEffect, Fragment } from "react";
import { useAuth } from "@/lib/auth-context";
import {
  getRunSummaryApi,
  getRunResultsApi,
  downloadReportCsvApi,
  listReconciliationRunsApi,
  type ResultsFilterParams,
} from "@/lib/api";
import { MATCHING_RULES } from "@/lib/matching-rules";
import {
  formatIndianNumber,
  formatInr,
  getOutcomeLabel,
  getOutcomeTone,
} from "@/lib/utils";
import type { RunSummaryResponse, ReconciliationResultDto } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  BarChart3,
  Download,
  Filter,
  Search,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  LogIn,
  Info,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

interface ResultsViewProps {
  initialRunId?: number | undefined;
}

export function ResultsView({ initialRunId }: ResultsViewProps) {
  const { token, isAuthenticated, openLoginModal } = useAuth();

  const [activeRunId, setActiveRunId] = useState<number | null>(initialRunId || null);
  const [runIdInput, setRunIdInput] = useState<string>(
    initialRunId ? initialRunId.toString() : "",
  );

  const [summary, setSummary] = useState<RunSummaryResponse | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryError, setSummaryError] = useState<string | null>(null);

  const [results, setResults] = useState<ReconciliationResultDto[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [resultsLoading, setResultsLoading] = useState(false);

  // Filters
  const [resultTypeFilter, setResultTypeFilter] = useState<string>("");
  const [fromDateFilter, setFromDateFilter] = useState<string>("");
  const [toDateFilter, setToDateFilter] = useState<string>("");

  const [csvDownloading, setCsvDownloading] = useState(false);
  const [expandedRowId, setExpandedRowId] = useState<number | null>(null);
  const [showFormulaTooltip, setShowFormulaTooltip] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || !token) return;

    if (!activeRunId) {
      listReconciliationRunsApi(0, 1, token)
        .then((res) => {
          if (res.content && res.content.length > 0) {
            const latestId = res.content[0]!.id;
            setActiveRunId(latestId);
            setRunIdInput(latestId.toString());
          }
        })
        .catch(() => {
          // If runs cannot be fetched
        });
    }
  }, [isAuthenticated, token, activeRunId]);

  const loadSummary = async (id: number) => {
    setSummaryLoading(true);
    setSummaryError(null);
    try {
      const res = await getRunSummaryApi(id, token);
      setSummary(res);
    } catch (err: unknown) {
      setSummaryError(err instanceof Error ? err.message : "Failed to load run summary");
      setSummary(null);
    } finally {
      setSummaryLoading(false);
    }
  };

  const fetchResults = async (
    id: number,
    pageNum = 0,
    typeParam?: string,
    fromParam?: string,
    toParam?: string,
  ) => {
    setResultsLoading(true);
    try {
      const currentType = typeParam !== undefined ? typeParam : resultTypeFilter;
      const currentFrom = fromParam !== undefined ? fromParam : fromDateFilter;
      const currentTo = toParam !== undefined ? toParam : toDateFilter;

      const filters: ResultsFilterParams = {
        page: pageNum,
        size: 50,
      };
      if (currentType && currentType.trim()) filters.resultType = currentType.trim();
      if (currentFrom && currentFrom.trim()) filters.fromDate = currentFrom.trim();
      if (currentTo && currentTo.trim()) filters.toDate = currentTo.trim();

      const res = await getRunResultsApi(id, filters, token);
      setResults(res.content || []);
      setPage(res.number || 0);
      setTotalPages(res.totalPages || 1);
      setTotalElements(res.totalElements || 0);
    } catch (err) {
      console.error("Failed to load results:", err);
      setResults([]);
    } finally {
      setResultsLoading(false);
    }
  };

  useEffect(() => {
    if (activeRunId && token) {
      void loadSummary(activeRunId);
      void fetchResults(activeRunId, 0, resultTypeFilter, fromDateFilter, toDateFilter);
    }
  }, [activeRunId, token]);

  const handleRunSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const id = parseInt(runIdInput, 10);
    if (!isNaN(id) && id > 0) {
      setActiveRunId(id);
    }
  };

  const handleTypeSelect = (newType: string) => {
    setResultTypeFilter(newType);
    if (activeRunId) {
      void fetchResults(activeRunId, 0, newType, fromDateFilter, toDateFilter);
    }
  };

  const handleFromDateChange = (newDate: string) => {
    setFromDateFilter(newDate);
    if (activeRunId) {
      void fetchResults(activeRunId, 0, resultTypeFilter, newDate, toDateFilter);
    }
  };

  const handleToDateChange = (newDate: string) => {
    setToDateFilter(newDate);
    if (activeRunId) {
      void fetchResults(activeRunId, 0, resultTypeFilter, fromDateFilter, newDate);
    }
  };

  const handleApplyFilters = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeRunId) {
      void fetchResults(activeRunId, 0, resultTypeFilter, fromDateFilter, toDateFilter);
    }
  };

  const handleResetFilters = () => {
    setResultTypeFilter("");
    setFromDateFilter("");
    setToDateFilter("");
    if (activeRunId) {
      void fetchResults(activeRunId, 0, "", "", "");
    }
  };

  const handleDownloadCsv = async () => {
    if (!activeRunId) return;
    setCsvDownloading(true);
    try {
      const blob = await downloadReportCsvApi(activeRunId, token);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `reconciliation-run-${activeRunId}-report.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Download failed");
    } finally {
      setCsvDownloading(false);
    }
  };

  const getResultBadgeStyle = (type: string) => {
    const tone = getOutcomeTone(type);
    if (tone === "exact") {
      return "bg-match-exact/10 text-match-exact border-match-exact/30";
    }
    if (tone === "tolerance") {
      return "bg-match-tolerance/10 text-match-tolerance border-match-tolerance/30";
    }
    if (tone === "missing") {
      return "bg-match-missing/10 text-match-missing border-match-missing/30";
    }
    return "bg-secondary text-secondary-foreground border-border";
  };

  const getOutcomeBarSegmentColor = (type: string) => {
    const tone = getOutcomeTone(type);
    if (tone === "exact") return "bg-match-exact";
    if (tone === "tolerance") return "bg-match-tolerance";
    if (tone === "missing") return "bg-match-missing";
    return "bg-muted-foreground/50";
  };

  const getOutcomeDotColor = (type: string) => {
    const tone = getOutcomeTone(type);
    if (tone === "exact") return "bg-match-exact";
    if (tone === "tolerance") return "bg-match-tolerance";
    if (tone === "missing") return "bg-match-missing";
    return "bg-muted-foreground";
  };

  // Calculate matching percentage strictly by INR monetary value
  const totalValueCalculated = summary
    ? (summary.matchedValue || 0) +
    (summary.unmatchedInternalValue || 0) +
    (summary.unmatchedBankCreditValue || 0) +
    (summary.unmatchedBankDebitValue || 0)
    : 0;

  const matchRatio =
    totalValueCalculated > 0 && summary?.matchedValue
      ? Math.round((summary.matchedValue / totalValueCalculated) * 100)
      : 0;

  const outcomeEntries = summary?.countPerResultType
    ? Object.entries(summary.countPerResultType).filter(([, count]) => count > 0)
    : [];
  const totalOutcomeCount = outcomeEntries.reduce((sum, [, count]) => sum + count, 0);

  if (!isAuthenticated) {
    return (
      <div className="space-y-6 max-w-3xl mx-auto py-4">
        <div className="rounded-xl border border-border bg-card p-8 text-center space-y-4">
          <div className="h-10 w-10 rounded-xl bg-secondary border border-border mx-auto flex items-center justify-center text-foreground">
            <BarChart3 className="h-5 w-5" />
          </div>
          <div className="space-y-1.5">
            <h1 className="font-serif italic text-2xl font-normal text-foreground">
              Sign In to View Reconciliation Results
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
              Transaction outcome classifications, variance breakdowns, and CSV exports require an
              authenticated session. Sign in to inspect run summaries.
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

  if (!activeRunId) {
    return (
      <div className="rounded-xl border border-border bg-card p-8 text-center space-y-3">
        <p className="text-xs sm:text-sm text-muted-foreground max-w-sm mx-auto">
          No reconciliation runs found yet. Upload a bank statement and internal ledger to run matching.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-border pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="font-serif italic text-2xl sm:text-3xl font-normal tracking-tight text-foreground">
              Ledger Outcomes &amp; Variance
            </h1>
            <span className="inline-flex items-center rounded-full border border-border bg-card px-2.5 py-0.5 text-xs font-mono font-medium text-foreground">
              Run #{formatIndianNumber(activeRunId)}
            </span>
            {summary && (
              <span className="inline-flex items-center gap-1 rounded-full border border-border bg-secondary px-2.5 py-0.5 text-xs font-medium text-foreground">
                <CheckCircle2 className="h-3 w-3" />
                {summary.status === "COMPLETED" ? "Completed" : summary.status}
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Matched totals, tolerance variances, unmatched items, and CSV export in INR.
          </p>
        </div>

        {/* Run Selector & CSV Download Button */}
        <div className="flex items-center gap-2.5 shrink-0 flex-wrap w-full lg:w-auto justify-between lg:justify-end">
          <form onSubmit={handleRunSearch} className="flex items-center gap-1.5">
            <Input
              id="run-id-input"
              type="number"
              min="1"
              value={runIdInput}
              onChange={(e) => setRunIdInput(e.target.value)}
              className="w-20 h-8 font-mono text-xs bg-card border-input text-foreground"
              placeholder="Run ID"
              aria-label="Run ID"
            />
            <Button
              type="submit"
              size="sm"
              variant="outline"
              className="h-8 text-xs font-medium gap-1 bg-card text-foreground"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Load</span>
            </Button>
          </form>

          <Button
            type="button"
            size="sm"
            onClick={() => void handleDownloadCsv()}
            disabled={csvDownloading || !summary}
            className="h-8 text-xs font-semibold gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            <Download className={`h-3.5 w-3.5 ${csvDownloading ? "animate-bounce" : ""}`} />
            <span>{csvDownloading ? "Exporting..." : "Export CSV Report"}</span>
          </Button>
        </div>
      </div>

      {/* Financial Overview KPI Rail */}
      {summaryLoading ? (
        <div className="p-8 text-center text-xs text-muted-foreground font-mono rounded-xl border border-border bg-card">
          Loading financial ledger for Run #{formatIndianNumber(activeRunId)}...
        </div>
      ) : summaryError ? (
        <div className="p-4 rounded-xl border border-match-missing/30 bg-match-missing/10 text-match-missing text-xs font-mono">
          {summaryError}
        </div>
      ) : summary ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            {/* 1. Matched Value */}
            <div className="rounded-xl border border-match-exact/30 bg-match-exact/5 p-4 relative">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-match-exact uppercase tracking-wide">
                  Matched Value
                </span>
                <button
                  type="button"
                  onClick={() => setShowFormulaTooltip(!showFormulaTooltip)}
                  className="text-muted-foreground hover:text-foreground transition-colors p-0.5"
                  title="View paired percentage formula"
                  aria-label="View paired percentage formula"
                >
                  <Info className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="text-xl font-bold tracking-tight text-match-exact font-mono tabular-nums text-right mt-1.5">
                {formatInr(summary.matchedValue)}
              </div>
              <div className="flex items-center justify-between text-[11px] text-muted-foreground mt-2 font-mono">
                <span>Matched</span>
                <span className="text-match-exact font-semibold">{matchRatio}% Paired</span>
              </div>

              {showFormulaTooltip && (
                <div className="absolute top-full left-0 right-0 z-30 mt-1 p-3 rounded-lg bg-card border border-border text-[11px] text-foreground shadow-lg leading-relaxed">
                  <strong>% Paired Formula (by INR monetary value):</strong>
                  <p className="mt-1 font-mono text-[10px] text-match-exact break-words">
                    matchedValue ÷ (matchedValue + unmatchedInternal + unmatchedBankCr + unmatchedBankDr) × 100
                  </p>
                  <p className="mt-1 text-muted-foreground">
                    Calculated by total INR amount, not transaction count.
                  </p>
                </div>
              )}
            </div>

            {/* 2. Explained Value */}
            <div className="rounded-xl border border-border bg-card p-4">
              <div className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">
                Explained Value
              </div>
              <div className="text-xl font-bold tracking-tight text-foreground font-mono tabular-nums text-right mt-1.5">
                {formatInr(summary.explainedValue)}
              </div>
              <p
                className="text-[11px] text-muted-foreground mt-2 truncate"
                title="Bank service charges and ignored failed payments"
              >
                Bank charges &amp; failed orders
              </p>
            </div>

            {/* 3. Unmatched Internal */}
            <div className="rounded-xl border border-match-missing/30 bg-match-missing/5 p-4">
              <div className="text-[11px] font-semibold text-match-missing uppercase tracking-wide">
                Unmatched Internal
              </div>
              <div className="text-xl font-bold tracking-tight text-match-missing font-mono tabular-nums text-right mt-1.5">
                {formatInr(summary.unmatchedInternalValue)}
              </div>
              <p className="text-[11px] text-muted-foreground mt-2">
                Internal items missing in bank
              </p>
            </div>

            {/* 4. Unmatched Bank Credits */}
            <div className="rounded-xl border border-match-tolerance/30 bg-match-tolerance/5 p-4">
              <div className="text-[11px] font-semibold text-match-tolerance uppercase tracking-wide">
                Unmatched Bank (Cr)
              </div>
              <div className="text-xl font-bold tracking-tight text-match-tolerance font-mono tabular-nums text-right mt-1.5">
                {formatInr(summary.unmatchedBankCreditValue)}
              </div>
              <p className="text-[11px] text-muted-foreground mt-2">
                Bank credits missing in internal
              </p>
            </div>

            {/* 5. Unmatched Bank Debits */}
            <div className="rounded-xl border border-match-missing/30 bg-match-missing/5 p-4">
              <div className="text-[11px] font-semibold text-match-missing uppercase tracking-wide">
                Unmatched Bank (Dr)
              </div>
              <div className="text-xl font-bold tracking-tight text-match-missing font-mono tabular-nums text-right mt-1.5">
                {formatInr(summary.unmatchedBankDebitValue)}
              </div>
              <p className="text-[11px] text-muted-foreground mt-2">
                Direct debits missing in internal
              </p>
            </div>
          </div>

          {/* Slim Horizontal Outcome Share Bar (uses already-loaded countPerResultType) */}
          {totalOutcomeCount > 0 && (
            <div className="rounded-xl border border-border bg-card px-4 py-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-semibold text-foreground">Outcome share</span>
                  <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                    ({formatIndianNumber(totalOutcomeCount)} records)
                  </span>
                </div>
                <span className="text-[11px] text-muted-foreground">
                  {resultTypeFilter
                    ? `Filtered by ${getOutcomeLabel(resultTypeFilter)} — click again to clear`
                    : "Click any segment to filter rows"}
                </span>
              </div>

              {/* Segmented Horizontal Bar */}
              <div
                className="h-3 w-full rounded-full overflow-hidden flex bg-secondary border border-border"
                role="group"
                aria-label="Outcome distribution share"
              >
                {outcomeEntries.map(([type, count]) => {
                  const share = (count / totalOutcomeCount) * 100;
                  const isActive = resultTypeFilter === type;
                  const isDimmed = Boolean(resultTypeFilter) && !isActive;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => handleTypeSelect(isActive ? "" : type)}
                      style={{ width: `${share}%`, minWidth: "6px" }}
                      title={`${getOutcomeLabel(type)}: ${formatIndianNumber(count)} (${Math.round(share)}%)`}
                      aria-label={`Filter by ${getOutcomeLabel(type)}: ${formatIndianNumber(count)} records`}
                      aria-pressed={isActive}
                      className={`h-full transition-opacity cursor-pointer border-r border-card/50 last:border-r-0 ${getOutcomeBarSegmentColor(
                        type,
                      )} ${isDimmed ? "opacity-35 hover:opacity-75" : "opacity-100"}`}
                    />
                  );
                })}
              </div>

              {/* Compact Clickable Legend */}
              <div className="flex flex-wrap items-center gap-1.5">
                {outcomeEntries.map(([type, count]) => {
                  const pct = Math.round((count / totalOutcomeCount) * 100);
                  const isActive = resultTypeFilter === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => handleTypeSelect(isActive ? "" : type)}
                      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] border transition-colors cursor-pointer ${isActive
                          ? "bg-accent text-accent-foreground border-ring/50 font-semibold"
                          : "bg-background text-foreground/85 border-border hover:bg-secondary"
                        }`}
                    >
                      <span className={`h-2 w-2 rounded-full shrink-0 ${getOutcomeDotColor(type)}`} />
                      <span>{getOutcomeLabel(type)}</span>
                      <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
                        {formatIndianNumber(count)} ({pct}%)
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      ) : null}

      {/* 2-Column Workspace: Left 8-Cols Table, Right 4-Cols Sticky Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Transaction Outcomes Table */}
        <div className="lg:col-span-8 rounded-xl border border-border bg-card overflow-hidden">
          <div className="p-4 border-b border-border flex items-center justify-between gap-2 flex-wrap">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
                  <span>Transaction Outcomes</span>
                  <span className="text-xs font-mono font-medium text-muted-foreground tabular-nums">
                    ({formatIndianNumber(totalElements)})
                  </span>
                </h2>
                {resultTypeFilter && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent text-accent-foreground border border-border text-[11px] font-medium">
                    {getOutcomeLabel(resultTypeFilter)}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Exact pairings, settlement variances, and exception classifications
              </p>
            </div>

            {(resultTypeFilter || fromDateFilter || toDateFilter) && (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={handleResetFilters}
                className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground gap-1"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset Filters</span>
              </Button>
            )}
          </div>

          {/* Filter Ribbon Row */}
          <div className="px-4 py-2.5 border-b border-border bg-secondary/40">
            <form onSubmit={handleApplyFilters} className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5 w-full sm:w-auto sm:min-w-[220px]">
                <label
                  htmlFor="result-type-select"
                  className="text-[11px] text-muted-foreground font-medium shrink-0"
                >
                  Outcome:
                </label>
                <select
                  id="result-type-select"
                  value={resultTypeFilter}
                  onChange={(e) => handleTypeSelect(e.target.value)}
                  className="h-8 flex-1 rounded-md bg-card border border-input text-foreground text-xs px-2.5 py-1 focus:outline-none focus:ring-1 focus:ring-ring"
                >
                  <option value="">All Outcomes</option>
                  {MATCHING_RULES.map((r) => (
                    <option key={r.resultType} value={r.resultType}>
                      {getOutcomeLabel(r.resultType)}
                    </option>
                  ))}
                  <option value="REFUND_PENDING_BANK">Refund pending bank</option>
                </select>
              </div>

              <div className="flex items-center gap-1.5 w-full sm:w-auto">
                <label
                  htmlFor="from-date-input"
                  className="text-[11px] text-muted-foreground font-medium shrink-0"
                >
                  From:
                </label>
                <input
                  id="from-date-input"
                  type="date"
                  value={fromDateFilter}
                  onChange={(e) => handleFromDateChange(e.target.value)}
                  className="h-8 flex-1 sm:w-36 rounded-md bg-card border border-input text-foreground text-xs px-2.5 py-1 focus:outline-none focus:ring-1 focus:ring-ring font-mono"
                />
              </div>

              <div className="flex items-center gap-1.5 w-full sm:w-auto">
                <label
                  htmlFor="to-date-input"
                  className="text-[11px] text-muted-foreground font-medium shrink-0"
                >
                  To:
                </label>
                <input
                  id="to-date-input"
                  type="date"
                  value={toDateFilter}
                  onChange={(e) => handleToDateChange(e.target.value)}
                  className="h-8 flex-1 sm:w-36 rounded-md bg-card border border-input text-foreground text-xs px-2.5 py-1 focus:outline-none focus:ring-1 focus:ring-ring font-mono"
                />
              </div>

              <Button
                type="submit"
                size="sm"
                variant="outline"
                className="h-8 text-xs font-medium gap-1.5 bg-card text-foreground px-3.5 w-full sm:w-auto shrink-0"
              >
                <Filter className="h-3 w-3" />
                <span>Apply</span>
              </Button>
            </form>
          </div>

          {/* Table Viewport */}
          <div>
            {resultsLoading ? (
              <div className="p-8 text-center text-xs text-muted-foreground font-mono">
                Loading transaction records...
              </div>
            ) : results.length === 0 ? (
              <div className="p-8 text-center text-xs text-muted-foreground">
                No transactions match the selected filter criteria for Run #{formatIndianNumber(activeRunId)}.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-border bg-secondary/60 text-muted-foreground font-mono text-[11px]">
                      <th className="py-2.5 px-3 font-semibold">ID</th>
                      <th className="py-2.5 px-3 font-semibold">OUTCOME</th>
                      <th className="py-2.5 px-3 font-semibold">RULE</th>
                      <th className="py-2.5 px-3 font-semibold text-right">VARIANCE</th>
                      <th className="py-2.5 px-3 font-semibold">INTERNAL TX</th>
                      <th className="py-2.5 px-3 font-semibold">BANK REF</th>
                      <th className="py-2.5 px-3 font-semibold">EXPLANATION</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border font-mono text-xs">
                    {results.map((r) => {
                      const isExpanded = expandedRowId === r.id;
                      return (
                        <Fragment key={r.id}>
                          <tr
                            className="hover:bg-secondary/40 transition-colors cursor-pointer group"
                            onClick={() => setExpandedRowId(isExpanded ? null : r.id)}
                          >
                            <td className="py-2.5 px-3 font-semibold text-muted-foreground tabular-nums">
                              #{formatIndianNumber(r.id)}
                            </td>
                            <td className="py-2.5 px-3 font-sans whitespace-nowrap">
                              <span
                                className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-medium border ${getResultBadgeStyle(
                                  r.resultType,
                                )}`}
                              >
                                {getOutcomeLabel(r.resultType)}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 font-sans font-medium text-foreground text-[11px] truncate max-w-[140px]">
                              {r.ruleName}
                            </td>
                            <td className="py-2.5 px-3 tabular-nums text-right font-medium">
                              {r.amountDifference !== 0 &&
                                r.amountDifference !== null &&
                                r.amountDifference !== undefined ? (
                                <span className="text-match-tolerance">
                                  {formatInr(r.amountDifference)}
                                </span>
                              ) : (
                                <span className="text-muted-foreground">{formatInr(0)}</span>
                              )}
                            </td>
                            <td
                              className="py-2.5 px-3 text-muted-foreground max-w-[110px] truncate"
                              title={r.internalTransactionIds || ""}
                            >
                              {r.internalTransactionIds || "—"}
                            </td>
                            <td
                              className="py-2.5 px-3 text-muted-foreground max-w-[110px] truncate"
                              title={r.bankReferences || ""}
                            >
                              {r.bankReferences || "—"}
                            </td>
                            <td className="py-2.5 px-3 text-muted-foreground max-w-[180px] truncate text-[11px] font-sans">
                              <div className="flex items-center justify-between gap-1">
                                <span className="truncate">{r.explanation}</span>
                                {isExpanded ? (
                                  <ChevronUp className="h-3 w-3 shrink-0 text-muted-foreground" />
                                ) : (
                                  <ChevronDown className="h-3 w-3 shrink-0 text-muted-foreground opacity-0 group-hover:opacity-100" />
                                )}
                              </div>
                            </td>
                          </tr>
                          {isExpanded && (
                            <tr className="bg-secondary/35 border-b border-border">
                              <td colSpan={7} className="p-3.5 text-xs text-foreground space-y-1.5 font-sans">
                                <div className="font-semibold text-foreground">Full Explanation:</div>
                                <p className="text-muted-foreground">{r.explanation}</p>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 font-mono text-[11px]">
                                  <div>
                                    <span className="text-muted-foreground">Internal Tx IDs:</span>{" "}
                                    <span className="text-foreground">{r.internalTransactionIds || "None"}</span>
                                  </div>
                                  <div>
                                    <span className="text-muted-foreground">Bank References:</span>{" "}
                                    <span className="text-foreground">{r.bankReferences || "None"}</span>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between p-3 border-t border-border text-xs text-muted-foreground font-mono bg-secondary/40">
                <span>
                  Page {formatIndianNumber(page + 1)} of {formatIndianNumber(totalPages)} ({formatIndianNumber(totalElements)} total items)
                </span>
                <div className="flex items-center gap-1.5">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page === 0 || resultsLoading}
                    onClick={() => void fetchResults(activeRunId, page - 1)}
                    className="h-7 w-7 p-0 bg-card text-foreground"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= totalPages - 1 || resultsLoading}
                    onClick={() => void fetchResults(activeRunId, page + 1)}
                    className="h-7 w-7 p-0 bg-card text-foreground"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Sticky Analysis & Distribution Rail */}
        <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-24">
          {/* Outcome Category Distribution */}
          {summary?.countPerResultType && Object.keys(summary.countPerResultType).length > 0 && (
            <div className="rounded-xl border border-border bg-card p-4 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-border">
                <h2 className="text-xs font-semibold text-foreground uppercase tracking-wider font-mono">
                  Outcome Categories
                </h2>
                <span className="text-[11px] text-muted-foreground">Filter</span>
              </div>

              <div className="space-y-1.5">
                {Object.entries(summary.countPerResultType).map(([type, count]) => {
                  const isActive = resultTypeFilter === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => handleTypeSelect(isActive ? "" : type)}
                      className={`w-full flex items-center justify-between p-2 rounded-lg text-xs transition-colors border text-left cursor-pointer ${isActive
                          ? "bg-accent text-accent-foreground border-ring/50"
                          : "bg-background/70 text-foreground border-border hover:bg-secondary/60"
                        }`}
                    >
                      <span className="flex items-center gap-2 font-medium text-xs truncate mr-2">
                        <span className={`h-2 w-2 rounded-full shrink-0 ${getOutcomeDotColor(type)}`} />
                        <span className="truncate">{getOutcomeLabel(type)}</span>
                      </span>
                      <span className="font-mono font-semibold tabular-nums px-2 py-0.5 rounded-full bg-card border border-border text-foreground text-[11px]">
                        {formatIndianNumber(count)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Financial Reconciliation Ratio Card */}
          <div className="rounded-xl border border-border bg-card p-4 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <h2 className="text-xs font-semibold text-foreground uppercase tracking-wider font-mono">
                Matching Efficiency
              </h2>
              <span className="text-[11px] font-mono text-muted-foreground">INR Balance</span>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Total Run Volume</span>
                <span className="font-mono text-foreground font-semibold tabular-nums">
                  {formatInr(totalValueCalculated)}
                </span>
              </div>
              <div className="w-full bg-secondary h-2 rounded-full overflow-hidden flex border border-border">
                <div
                  className="bg-match-exact h-full transition-all duration-300"
                  style={{ width: `${matchRatio}%` }}
                  title={`Matched: ${matchRatio}%`}
                />
                <div
                  className="bg-match-missing h-full transition-all duration-300"
                  style={{ width: `${100 - matchRatio}%` }}
                  title={`Variance: ${100 - matchRatio}%`}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] font-mono text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-match-exact" />
                  Matched: {matchRatio}%
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-match-missing" />
                  Variance: {100 - matchRatio}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
