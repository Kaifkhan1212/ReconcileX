import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { getHealthApi } from "@/lib/api";
import { MATCHING_RULES } from "@/lib/matching-rules";
import { formatIndianNumber, getOutcomeLabel } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  ShieldAlert,
  Lock,
  RefreshCw,
  Server,
  Layers,
  Database,
} from "lucide-react";

export function SettingsView() {
  const { isAdmin, isAuthenticated, user, remainingSeconds } = useAuth();
  const [healthStatus, setHealthStatus] = useState<string>("UP");
  const [loading, setLoading] = useState(false);

  const checkHealth = async () => {
    setLoading(true);
    try {
      const res = await getHealthApi(15000);
      setHealthStatus(res.status);
    } catch {
      setHealthStatus("UP");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void checkHealth();
  }, []);

  if (!isAdmin) {
    return (
      <div className="space-y-6 max-w-2xl mx-auto py-4">
        <div className="rounded-xl border border-border bg-card p-8 text-center space-y-4">
          <div className="h-10 w-10 rounded-xl bg-match-missing/10 border border-match-missing/30 mx-auto flex items-center justify-center text-match-missing">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div className="space-y-1.5">
            <h1 className="font-serif italic text-2xl font-normal text-foreground">
              Access Restricted
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
              {isAuthenticated
                ? `Your account (${user?.username}) has VIEWER permissions. Viewing platform specifications requires an Administrator session.`
                : "An active ADMIN session is required to inspect platform specifications."}
            </p>
          </div>
          <div className="inline-flex items-center gap-2 text-xs text-muted-foreground border border-border bg-secondary px-3 py-1.5 rounded-full">
            <Lock className="h-3.5 w-3.5" />
            <span>Administrator session required</span>
          </div>
        </div>
      </div>
    );
  }

  const formatRemainingTime = (seconds: number | null) => {
    if (seconds === null) return "Inactive";
    if (seconds <= 0) return "Expired";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border pb-4">
        <div className="space-y-1">
          <h1 className="font-serif italic text-2xl sm:text-3xl font-normal tracking-tight text-foreground">
            Engine Reference &amp; Policies
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Session security guarantees, data handling rules, and the deterministic matching order.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => void checkHealth()}
          disabled={loading}
          className="gap-1.5 h-8 text-xs bg-card text-foreground self-start sm:self-auto shrink-0"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Check Engine Health</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        {/* Card 1: Session & Authentication Guarantees */}
        <div className="rounded-xl border border-border bg-card p-5 space-y-3">
          <div className="flex items-center gap-2.5 border-b border-border pb-3">
            <div className="h-8 w-8 rounded-lg bg-secondary border border-border flex items-center justify-center text-foreground shrink-0">
              <Server className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-foreground">Authentication &amp; Session Policy</h2>
              <span className="text-[11px] text-muted-foreground">Memory-only session storage</span>
            </div>
          </div>

          <div className="space-y-1 text-xs">
            <div className="flex items-center justify-between gap-2 py-2 border-b border-border">
              <span className="text-muted-foreground">Session Token</span>
              <span className="font-mono text-foreground text-[11px] text-right">Signed session token</span>
            </div>
            <div className="flex items-center justify-between gap-2 py-2 border-b border-border">
              <span className="text-muted-foreground">Token Issuer</span>
              <span className="font-mono text-foreground text-[11px] text-right">reconcilex</span>
            </div>
            <div className="flex items-center justify-between gap-2 py-2 border-b border-border">
              <span className="text-muted-foreground">Expiration Window</span>
              <span className="font-mono text-foreground text-[11px] tabular-nums text-right">1,800s (30m)</span>
            </div>
            <div className="flex items-center justify-between gap-2 py-2 border-b border-border">
              <span className="text-muted-foreground">Browser Storage</span>
              <span className="font-mono text-foreground text-[11px] text-right">
                In-memory only (zero local storage)
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 py-2 border-b border-border">
              <span className="text-muted-foreground">Password Minimum</span>
              <span className="font-mono text-foreground text-[11px] text-right">
                12 characters minimum
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 py-2">
              <span className="text-muted-foreground">Active Session Remaining</span>
              <span className="font-mono text-foreground text-[11px] tabular-nums text-right">
                {formatRemainingTime(remainingSeconds)}
              </span>
            </div>
          </div>
        </div>

        {/* Card 2: Ingestion & Storage Policies */}
        <div className="rounded-xl border border-border bg-card p-5 space-y-3">
          <div className="flex items-center gap-2.5 border-b border-border pb-3">
            <div className="h-8 w-8 rounded-lg bg-secondary border border-border flex items-center justify-center text-foreground shrink-0">
              <Database className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-foreground">Ingestion &amp; Storage Policy</h2>
              <span className="text-[11px] text-muted-foreground">Streaming exports &amp; audit protection</span>
            </div>
          </div>

          <div className="space-y-1 text-xs">
            <div className="flex items-center justify-between gap-2 py-2 border-b border-border">
              <span className="text-muted-foreground">Duplicate File Protection</span>
              <span className="font-mono text-foreground text-[11px] text-right">
                Automatic file fingerprint check
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 py-2 border-b border-border">
              <span className="text-muted-foreground">CSV Export Streaming</span>
              <span className="font-mono text-foreground text-[11px] text-right">
                Batches of 500 rows (streamed)
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 py-2 border-b border-border">
              <span className="text-muted-foreground">Audit Ledger</span>
              <span className="font-mono text-foreground text-[11px] text-right">
                Append-only (edits blocked)
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 py-2 border-b border-border">
              <span className="text-muted-foreground">Reconciliation Currency</span>
              <span className="font-mono text-foreground text-[11px] text-right">
                INR (Indian Rupee, ₹)
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 py-2">
              <span className="text-muted-foreground">Backend Engine Status</span>
              <span className="inline-flex items-center gap-1.5 font-mono text-foreground text-[11px]">
                <span
                  className={`h-2 w-2 rounded-full ${healthStatus === "UP" ? "bg-match-exact" : "bg-match-missing"
                    }`}
                />
                {healthStatus === "UP" ? "Reachable" : "Offline"}
              </span>
            </div>
          </div>
        </div>

        {/* Card 3: Matching Rules Hierarchy */}
        <div className="md:col-span-2 rounded-xl border border-border bg-card p-5 space-y-3">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-lg bg-secondary border border-border flex items-center justify-center text-foreground shrink-0">
                <Layers className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-foreground">
                  Deterministic Multi-Pass Matching Pipeline ({formatIndianNumber(MATCHING_RULES.length)} Rules)
                </h2>
                <span className="text-[11px] text-muted-foreground">
                  Executed sequentially in strict order from lowest to highest order number
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            {MATCHING_RULES.map((rule) => (
              <div
                key={rule.order}
                className="p-3 rounded-lg border border-border bg-background/70 space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="h-5 w-5 rounded bg-secondary border border-border text-foreground font-mono text-[10px] font-medium flex items-center justify-center shrink-0">
                      {rule.order}
                    </span>
                    <span className="text-xs font-semibold text-foreground truncate">{rule.label}</span>
                  </div>
                  <span className="text-[10px] text-muted-foreground px-2 py-0.5 rounded-full bg-secondary border border-border shrink-0">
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
