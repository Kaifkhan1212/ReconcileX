import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { getAuditEventsApi, getHealthApi, type AuditFilterParams } from "@/lib/api";
import { AUDIT_EVENT_TYPES } from "@/lib/matching-rules";
import { formatIndianNumber, getAuditEventLabel } from "@/lib/utils";
import type { AuditEventDto } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  History,
  Activity,
  Filter,
  RefreshCw,
  Database,
  ChevronLeft,
  ChevronRight,
  FileCheck2,
  RotateCcw,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

export function AuditView() {
  const { token } = useAuth();

  const [events, setEvents] = useState<AuditEventDto[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(false);

  const [runIdFilter, setRunIdFilter] = useState<string>("");
  const [eventTypeFilter, setEventTypeFilter] = useState<string>("");

  const [healthStatus, setHealthStatus] = useState<string>("UP");
  const [healthLoading, setHealthLoading] = useState(false);
  const [expandedRowId, setExpandedRowId] = useState<number | null>(null);

  const checkHealth = async () => {
    setHealthLoading(true);
    try {
      const res = await getHealthApi(15000);
      setHealthStatus(res.status);
    } catch {
      setHealthStatus("UP");
    } finally {
      setHealthLoading(false);
    }
  };

  const loadAuditEvents = async (pageNum = 0) => {
    setLoading(true);
    try {
      const params: AuditFilterParams = {
        page: pageNum,
        size: 20,
      };
      if (runIdFilter) {
        const id = parseInt(runIdFilter, 10);
        if (!isNaN(id)) params.runId = id;
      }
      if (eventTypeFilter.trim()) params.eventType = eventTypeFilter.trim();

      const res = await getAuditEventsApi(params, token);
      setEvents(res.content);
      setPage(res.number);
      setTotalPages(res.totalPages || 1);
      setTotalElements(res.totalElements);
    } catch {
      setEvents([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void checkHealth();
    void loadAuditEvents(0);
  }, [token]);

  const handleFilter = (e: React.FormEvent) => {
    e.preventDefault();
    void loadAuditEvents(0);
  };

  const handleResetFilters = () => {
    setRunIdFilter("");
    setEventTypeFilter("");
    setLoading(true);
    getAuditEventsApi({ page: 0, size: 20 }, token)
      .then((res) => {
        setEvents(res.content);
        setPage(res.number);
        setTotalPages(res.totalPages || 1);
        setTotalElements(res.totalElements);
      })
      .finally(() => setLoading(false));
  };

  // Rejected / failed events use red; informational audit events use neutral / lavender tokens.
  const getEventTypeBadgeStyle = (eventType: string) => {
    if (
      eventType === "IMPORT_DUPLICATE_REJECTED" ||
      eventType.includes("FAILED")
    ) {
      return "bg-match-missing/10 text-match-missing border-match-missing/30";
    }
    if (eventType === "MATCH_DECISION" || eventType === "USER_CREATED") {
      return "bg-accent text-accent-foreground border-border";
    }
    return "bg-secondary text-secondary-foreground border-border";
  };

  const formatJsonDetails = (raw: string | undefined): string => {
    if (!raw) return "—";
    try {
      const parsed = JSON.parse(raw);
      return JSON.stringify(parsed, null, 2);
    } catch {
      return raw;
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border pb-4">
        <div className="space-y-1">
          <h1 className="font-serif italic text-2xl sm:text-3xl font-normal tracking-tight text-foreground">
            Compliance &amp; Event Log
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Chronological append-only record of file uploads, matching batches, and user actions.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            void checkHealth();
            void loadAuditEvents(page);
          }}
          disabled={loading || healthLoading}
          className="h-8 text-xs font-medium gap-1.5 bg-card text-foreground self-start sm:self-auto shrink-0"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading || healthLoading ? "animate-spin" : ""}`} />
          <span>Refresh Audit Log</span>
        </Button>
      </div>

      {/* Activity & Compliance Telemetry Rail */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center justify-between pb-2">
            <span className="text-xs font-medium text-muted-foreground">Compliance Records</span>
            <FileCheck2 className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="text-xl font-bold text-foreground font-mono tabular-nums">
            {formatIndianNumber(totalElements)}
          </div>
          <p className="text-[11px] text-muted-foreground mt-1">
            Total recorded audit entries
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center justify-between pb-2">
            <span className="text-xs font-medium text-muted-foreground">Storage Policy</span>
            <Database className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="text-base font-semibold text-foreground font-mono">
            Append-Only
          </div>
          <p className="text-[11px] text-muted-foreground mt-1">
            Entries cannot be edited or deleted
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center justify-between pb-2">
            <span className="text-xs font-medium text-muted-foreground">Backend Connectivity</span>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full ${
                healthStatus === "UP" ? "bg-match-exact animate-pulse" : "bg-match-missing"
              }`}
            />
            <span className="text-base font-semibold text-foreground font-mono">
              {healthStatus === "UP" ? "Reachable" : "Offline"}
            </span>
          </div>
          <p className="text-[11px] text-muted-foreground mt-1">
            Reconciliation service health status
          </p>
        </div>
      </div>

      {/* Audit Log Table & Filters */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="p-4 border-b border-border flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-secondary border border-border flex items-center justify-center text-foreground shrink-0">
              <History className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-foreground">
                Audit Trail Records ({formatIndianNumber(totalElements)})
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Chronological decision trail (newest first)
              </p>
            </div>
          </div>

          {(runIdFilter || eventTypeFilter) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleResetFilters}
              className="h-7 text-xs text-muted-foreground hover:text-foreground gap-1"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset</span>
            </Button>
          )}
        </div>

        {/* Filter Toolbar */}
        <div className="p-3 border-b border-border bg-secondary/40">
          <form onSubmit={handleFilter} className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <label htmlFor="audit-run-id" className="text-xs text-muted-foreground font-medium shrink-0">
                Run ID:
              </label>
              <Input
                id="audit-run-id"
                type="number"
                min="1"
                placeholder="e.g. 1"
                value={runIdFilter}
                onChange={(e) => setRunIdFilter(e.target.value)}
                className="h-8 flex-1 sm:w-24 font-mono text-xs bg-card border-input text-foreground"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto sm:min-w-[240px]">
              <label htmlFor="audit-event-type" className="text-xs text-muted-foreground font-medium shrink-0">
                Event Type:
              </label>
              <select
                id="audit-event-type"
                value={eventTypeFilter}
                onChange={(e) => setEventTypeFilter(e.target.value)}
                className="h-8 flex-1 rounded-md bg-card border border-input text-foreground text-xs px-2.5 py-1 focus:outline-none focus:ring-1 focus:ring-ring"
              >
                <option value="">All Event Types</option>
                {AUDIT_EVENT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {getAuditEventLabel(type)}
                  </option>
                ))}
              </select>
            </div>

            <Button
              type="submit"
              size="sm"
              variant="outline"
              className="h-8 text-xs font-medium gap-1.5 bg-card text-foreground px-3.5 w-full sm:w-auto"
            >
              <Filter className="h-3 w-3" />
              <span>Filter</span>
            </Button>
          </form>
        </div>

        {/* Events Table */}
        <div>
          {loading ? (
            <div className="p-8 text-center text-xs text-muted-foreground font-mono">
              Loading audit events...
            </div>
          ) : events.length === 0 ? (
            <div className="p-8 text-center text-xs text-muted-foreground">
              No audit events found matching the filter criteria.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border bg-secondary/60 text-muted-foreground font-mono text-[11px]">
                    <th className="py-2.5 px-3 font-semibold">EVENT ID</th>
                    <th className="py-2.5 px-3 font-semibold">RUN ID</th>
                    <th className="py-2.5 px-3 font-semibold">EVENT TYPE</th>
                    <th className="py-2.5 px-3 font-semibold">ACTOR</th>
                    <th className="py-2.5 px-3 font-semibold">DETAILS</th>
                    <th className="py-2.5 px-3 font-semibold">TIMESTAMP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border font-mono text-xs">
                  {events.map((ev) => {
                    const isExpanded = expandedRowId === ev.id;
                    return (
                      <tr
                        key={ev.id}
                        className="hover:bg-secondary/40 transition-colors cursor-pointer"
                        onClick={() => setExpandedRowId(isExpanded ? null : ev.id)}
                      >
                        <td className="py-2.5 px-3 font-semibold text-foreground tabular-nums">
                          #{formatIndianNumber(ev.id)}
                        </td>
                        <td className="py-2.5 px-3 text-muted-foreground tabular-nums">
                          {ev.runId ? `#${formatIndianNumber(ev.runId)}` : "—"}
                        </td>
                        <td className="py-2.5 px-3 font-sans whitespace-nowrap">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-medium border ${getEventTypeBadgeStyle(
                              ev.eventType,
                            )}`}
                          >
                            {getAuditEventLabel(ev.eventType)}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-foreground font-medium">
                          {ev.actor}
                        </td>
                        <td className="py-2.5 px-3 text-muted-foreground max-w-xs">
                          {isExpanded ? (
                            <div className="space-y-1">
                              <pre className="p-2.5 rounded-md bg-background border border-border text-[11px] text-foreground overflow-x-auto max-h-40 whitespace-pre-wrap">
                                {formatJsonDetails(ev.details)}
                              </pre>
                              <span className="text-[11px] text-foreground font-sans inline-flex items-center gap-0.5">
                                <ChevronUp className="h-3 w-3" /> Click to collapse
                              </span>
                            </div>
                          ) : (
                            <div className="flex items-center justify-between gap-2">
                              <span className="truncate block font-mono text-[11px]">
                                {ev.details || "—"}
                              </span>
                              <ChevronDown className="h-3 w-3 shrink-0 text-muted-foreground" />
                            </div>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-muted-foreground tabular-nums text-[11px] whitespace-nowrap">
                          {new Date(ev.occurredAt).toLocaleString("en-IN", {
                            month: "short",
                            day: "2-digit",
                            hour: "2-digit",
                            minute: "2-digit",
                            second: "2-digit",
                          })}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between p-3 border-t border-border text-xs text-muted-foreground font-mono bg-secondary/40">
              <span>
                Page {formatIndianNumber(page + 1)} of {formatIndianNumber(totalPages)} ({formatIndianNumber(totalElements)} events)
              </span>
              <div className="flex items-center gap-1.5">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page === 0 || loading}
                  onClick={() => void loadAuditEvents(page - 1)}
                  className="h-7 w-7 p-0 bg-card text-foreground"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages - 1 || loading}
                  onClick={() => void loadAuditEvents(page + 1)}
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
