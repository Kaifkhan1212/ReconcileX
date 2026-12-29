import { useAuth } from "@/lib/auth-context";
import type { ActiveTab } from "@/routes/index";
import { Button } from "@/components/ui/button";
import {
  Shield,
  Eye,
  FileSpreadsheet,
  LogIn,
  CheckCircle2,
  Layers,
  TrendingUp,
  ClipboardList,
} from "lucide-react";

interface GuestDashboardViewProps {
  onNavigate: (tab: ActiveTab) => void;
}

interface SamplePair {
  id: string;
  bankRef: string;
  bankAmount: string;
  bankDate: string;
  ledgerId: string;
  ledgerAmount: string;
  ledgerDate: string;
  statusLabel: string;
  tone: "exact" | "tolerance" | "missing";
  delayMs: number;
}

const SAMPLE_PAIRS: SamplePair[] = [
  {
    id: "exact",
    bankRef: "BNK-1041",
    bankAmount: "₹12,500.00",
    bankDate: "14/12/2026",
    ledgerId: "TXN-8821",
    ledgerAmount: "₹12,500.00",
    ledgerDate: "14/12/2026",
    statusLabel: "Exact match",
    tone: "exact",
    delayMs: 100,
  },
  {
    id: "date",
    bankRef: "BNK-1042",
    bankAmount: "₹8,400.00",
    bankDate: "16/12/2026",
    ledgerId: "TXN-8822",
    ledgerAmount: "₹8,400.00",
    ledgerDate: "14/12/2026",
    statusLabel: "Date mismatch (+2d)",
    tone: "tolerance",
    delayMs: 320,
  },
  {
    id: "amount",
    bankRef: "BNK-1043",
    bankAmount: "₹4,910.00",
    bankDate: "14/12/2026",
    ledgerId: "TXN-8823",
    ledgerAmount: "₹5,000.00",
    ledgerDate: "14/12/2026",
    statusLabel: "Amount mismatch (-₹90.00)",
    tone: "tolerance",
    delayMs: 540,
  },
  {
    id: "missing",
    bankRef: "BNK-1044",
    bankAmount: "₹3,200.00",
    bankDate: "14/12/2026",
    ledgerId: "No matching entry",
    ledgerAmount: "—",
    ledgerDate: "—",
    statusLabel: "Missing in internal",
    tone: "missing",
    delayMs: 760,
  },
];

function getToneClasses(tone: SamplePair["tone"]) {
  if (tone === "exact") {
    return {
      pill: "bg-match-exact/10 text-match-exact border-match-exact/35",
      dot: "bg-match-exact",
      stroke: "stroke-match-exact",
    };
  }
  if (tone === "tolerance") {
    return {
      pill: "bg-match-tolerance/10 text-match-tolerance border-match-tolerance/35",
      dot: "bg-match-tolerance",
      stroke: "stroke-match-tolerance",
    };
  }
  return {
    pill: "bg-match-missing/10 text-match-missing border-match-missing/35",
    dot: "bg-match-missing",
    stroke: "stroke-match-missing",
  };
}

export function GuestDashboardView({ onNavigate: _onNavigate }: GuestDashboardViewProps) {
  const { openLoginModal } = useAuth();

  return (
    <div className="space-y-10 sm:space-y-12 max-w-6xl mx-auto">
      {/* Hero Section: Headline + Animated Matching Demo */}
      <section className="relative home-hero-wash rounded-3xl pt-2 pb-2 sm:pt-3 sm:pb-2 px-2 sm:px-4 space-y-6 sm:space-y-7">
        {/* Centered Italic Serif Headline + CTA */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <h1 className="font-serif italic text-3xl sm:text-4xl lg:text-[2.65rem] font-normal tracking-tight text-foreground leading-[1.08]">
            Bank statements &amp; ledgers,
            <br />
            <span className="relative inline-block">
              reconciled clearly.
              <svg
                aria-hidden="true"
                viewBox="0 0 260 14"
                fill="none"
                className="w-full h-2.5 mt-0.5 text-ring"
                preserveAspectRatio="none"
              >
                <path
                  d="M3 10.5C68 3.5 190 2.5 257 9.5"
                  stroke="currentColor"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          <p className="text-sm text-muted-foreground leading-relaxed max-w-xl mx-auto">
            Match bank statement CSVs against internal accounting ledgers in INR through 12
            deterministic rules — surfacing exact matches, timing variances, and missing records.
          </p>

          <div className="pt-0.5 flex flex-col items-center gap-1.5">
            <Button
              size="default"
              onClick={openLoginModal}
              className="rounded-full h-10 px-6 text-sm font-semibold gap-2 bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm"
            >
              <LogIn className="h-4 w-4" />
              Sign In to ReconcileX
            </Button>
            <p className="text-xs text-muted-foreground">
              Your workspace role is assigned automatically after sign in.
            </p>
          </div>
        </div>

        {/* Animated Matching Demo */}
        <div
          aria-label="Sample bank and ledger matching demonstration"
          className="max-w-5xl mx-auto rounded-2xl border border-border bg-card p-3.5 sm:p-4 shadow-sm space-y-2.5"
        >
          <div className="flex items-center justify-between gap-2 flex-wrap border-b border-border pb-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-foreground">
                12-Pass Deterministic Matching Preview
              </span>
              <span className="inline-flex items-center rounded-full border border-border bg-secondary px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                Sample data
              </span>
            </div>
            <div className="hidden md:grid grid-cols-[1fr_200px_1fr] w-full pt-1 text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
              <span>Bank Statement (4 rows)</span>
              <span className="text-center">Rule Match</span>
              <span className="text-right">Internal Ledger (4 rows)</span>
            </div>
          </div>

          <div className="space-y-2">
            {SAMPLE_PAIRS.map((pair) => {
              const tone = getToneClasses(pair.tone);
              const isMissing = pair.tone === "missing";
              return (
                <div
                  key={pair.id}
                  className="grid grid-cols-1 md:grid-cols-[1fr_200px_1fr] items-center gap-2 md:gap-3 p-2.5 md:p-0 rounded-xl md:rounded-none border md:border-0 border-border bg-background/60 md:bg-transparent"
                >
                  {/* Left: Bank Statement Row */}
                  <div className="rounded-lg border border-border bg-background px-3 py-2 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-mono text-xs font-semibold text-foreground truncate">
                        {pair.bankRef}
                      </div>
                      <div className="font-mono text-[11px] text-muted-foreground tabular-nums">
                        {pair.bankDate}
                      </div>
                    </div>
                    <div className="font-mono text-xs font-semibold text-foreground tabular-nums shrink-0">
                      {pair.bankAmount}
                    </div>
                  </div>

                  {/* Center: Animated Connection Line + Status Pill */}
                  <div className="flex flex-col items-center justify-center gap-0.5">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 200 12"
                      className="hidden md:block w-full h-3 overflow-visible"
                    >
                      {isMissing ? (
                        <line
                          x1="4"
                          y1="6"
                          x2="196"
                          y2="6"
                          strokeWidth="2"
                          strokeDasharray="4 4"
                          className={tone.stroke}
                        />
                      ) : (
                        <line
                          x1="4"
                          y1="6"
                          x2="196"
                          y2="6"
                          strokeWidth="2"
                          strokeLinecap="round"
                          style={{ animationDelay: `${pair.delayMs}ms` }}
                          className={`${tone.stroke} match-line-draw`}
                        />
                      )}
                    </svg>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-medium whitespace-nowrap ${tone.pill}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${tone.dot}`} />
                      {pair.statusLabel}
                    </span>
                  </div>

                  {/* Right: Internal Ledger Row */}
                  <div
                    className={`rounded-lg border px-3 py-2 flex items-center justify-between gap-3 ${
                      isMissing
                        ? "border-match-missing/35 bg-match-missing/5"
                        : "border-border bg-background"
                    }`}
                  >
                    <div className="min-w-0">
                      <div
                        className={`font-mono text-xs font-semibold truncate ${
                          isMissing ? "text-match-missing font-sans" : "text-foreground"
                        }`}
                      >
                        {pair.ledgerId}
                      </div>
                      <div className="font-mono text-[11px] text-muted-foreground tabular-nums">
                        {pair.ledgerDate}
                      </div>
                    </div>
                    <div className="font-mono text-xs font-semibold text-foreground tabular-nums shrink-0">
                      {pair.ledgerAmount}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Workspace Access by Role (Flat & Easy to Read) */}
      <section className="space-y-4 max-w-5xl mx-auto">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold tracking-tight text-foreground">
            Workspace access by role
          </h2>
          <p className="text-sm text-muted-foreground">
            Two permission tiers keep daily operations and read-only audit review clearly separated.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* ADMIN Workspace Card */}
          <div className="rounded-xl border border-border bg-card p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-lg bg-accent/60 border border-border flex items-center justify-center shrink-0 text-foreground">
                  <Shield className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-foreground">ADMIN Workspace</h3>
                  <span className="text-xs text-muted-foreground">
                    Operations, Imports &amp; User Governance
                  </span>
                </div>
              </div>
              <span className="text-[11px] font-mono font-medium px-2.5 py-0.5 rounded-full bg-accent text-accent-foreground border border-border shrink-0">
                ADMIN
              </span>
            </div>

            <ul className="space-y-2 text-xs text-foreground/85">
              {[
                "Upload bank statements and internal accounting CSV files",
                "Run 12-pass deterministic reconciliation batches",
                "Inspect financial KPIs, discrepancies, and variance breakdowns",
                "Manage team user accounts and role assignments",
                "Review the append-only compliance audit log",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2 leading-relaxed">
                  <CheckCircle2 className="h-3.5 w-3.5 text-foreground/70 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* VIEWER Workspace Card */}
          <div className="rounded-xl border border-border bg-card p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-lg bg-secondary border border-border flex items-center justify-center shrink-0 text-foreground">
                  <Eye className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-foreground">VIEWER Workspace</h3>
                  <span className="text-xs text-muted-foreground">
                    Read-Only Reporting &amp; Audit Review
                  </span>
                </div>
              </div>
              <span className="text-[11px] font-mono font-medium px-2.5 py-0.5 rounded-full bg-secondary text-secondary-foreground border border-border shrink-0">
                VIEWER
              </span>
            </div>

            <ul className="space-y-2 text-xs text-foreground/85">
              {[
                "View financial summary metrics for every reconciliation run",
                "Browse historical runs and batch execution status",
                "Filter matched transactions, timing variances, and missing items",
                "Inspect rule-by-rule explanations for any discrepancy",
                "Download streamed reconciliation reports as CSV",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2 leading-relaxed">
                  <CheckCircle2 className="h-3.5 w-3.5 text-foreground/70 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Platform Capabilities (Flat & Easy to Read) */}
      <section className="space-y-4 max-w-5xl mx-auto">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          How ReconcileX works
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {[
            {
              icon: FileSpreadsheet,
              title: "CSV Ingestion",
              desc: "Validates all 8 required columns for bank and ledger CSVs while blocking duplicate uploads.",
            },
            {
              icon: Layers,
              title: "12-Pass Matching",
              desc: "Evaluates exact matches, 1–3 day date tolerances, fee variances, and batch payouts in INR.",
            },
            {
              icon: TrendingUp,
              title: "Variance Reports",
              desc: "Groups matched totals, timing variances, and missing records with fast CSV export.",
            },
            {
              icon: ClipboardList,
              title: "Append-Only Audit",
              desc: "Records imports, runs, match outcomes, and user changes in a permanent audit log.",
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="rounded-xl border border-border bg-card p-4 space-y-2.5">
              <div className="h-8 w-8 rounded-lg bg-secondary border border-border flex items-center justify-center text-foreground">
                <Icon className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-xs font-semibold text-foreground">{title}</h3>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
