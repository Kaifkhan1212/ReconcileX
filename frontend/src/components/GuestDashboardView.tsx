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

export function GuestDashboardView({ onNavigate: _onNavigate }: GuestDashboardViewProps) {
  const { openLoginModal } = useAuth();

  return (
    <div className="space-y-16 sm:space-y-20 max-w-6xl mx-auto">
      {/* Hero Section: Tilted Taped Pastel Cards + Italic Serif Headline */}
      <section className="relative home-hero-wash rounded-3xl pt-4 pb-8 sm:pt-6 sm:pb-12 px-2 sm:px-4">
        {/* Fanned Pastel Specimen Cards (Tilted with Tape — Home Page Only) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5 pt-4 pb-10 sm:pb-14 max-w-5xl mx-auto">
          {/* Card 1: Match Statuses (Green/Amber/Red strictly for match status) */}
          <div className="relative rounded-2xl bg-pastel-lavender border border-border/70 p-4 shadow-sm flex flex-col justify-between min-h-[148px] transition-transform duration-200 sm:-rotate-3 lg:-rotate-6 lg:translate-y-4 hover:rotate-0 hover:-translate-y-1">
            <span className="tape-strip" aria-hidden="true" />
            <div className="space-y-1.5 pt-2">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-card/90 border border-match-exact/35 px-2 py-0.5 text-[11px] font-medium text-match-exact">
                <span className="h-1.5 w-1.5 rounded-full bg-match-exact" />
                Exact Match
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-card/90 border border-match-tolerance/35 px-2 py-0.5 text-[11px] font-medium text-match-tolerance">
                <span className="h-1.5 w-1.5 rounded-full bg-match-tolerance" />
                Date ±1–3d
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-card/90 border border-match-missing/35 px-2 py-0.5 text-[11px] font-medium text-match-missing">
                <span className="h-1.5 w-1.5 rounded-full bg-match-missing" />
                Missing
              </div>
            </div>
            <p className="text-[11px] font-medium text-foreground/85 pt-3">Clear match statuses</p>
          </div>

          {/* Card 2: 12-Pass Pipeline */}
          <div className="relative rounded-2xl bg-pastel-sand border border-border/70 p-4 shadow-sm flex flex-col justify-between min-h-[148px] transition-transform duration-200 sm:rotate-2 lg:-rotate-3 lg:translate-y-1 hover:rotate-0 hover:-translate-y-1">
            <span className="tape-strip" aria-hidden="true" />
            <div className="pt-2 space-y-1">
              <div className="font-mono text-2xl font-bold text-foreground tracking-tight">12</div>
              <p className="text-xs text-foreground/85 leading-snug">
                Ordered rules check exact matches, timing, fees &amp; payouts
              </p>
            </div>
            <p className="text-[11px] font-medium text-foreground/80 pt-3">Rule pipeline</p>
          </div>

          {/* Card 3: CSV Guard */}
          <div className="relative rounded-2xl bg-pastel-sky border border-border/70 p-4 shadow-sm flex flex-col justify-between min-h-[148px] transition-transform duration-200 sm:-rotate-1 lg:-rotate-1 lg:-translate-y-1 hover:rotate-0 hover:-translate-y-1">
            <span className="tape-strip" aria-hidden="true" />
            <div className="pt-2 space-y-1">
              <div className="font-mono text-2xl font-bold text-foreground tracking-tight">
                8 cols
              </div>
              <p className="text-xs text-foreground/85 leading-snug">
                Bank &amp; ledger CSVs verified in INR; duplicate files blocked
              </p>
            </div>
            <p className="text-[11px] font-medium text-foreground/80 pt-3">CSV validation</p>
          </div>

          {/* Card 4: Local Benchmark */}
          <div className="relative rounded-2xl bg-pastel-mist border border-border/70 p-4 shadow-sm flex flex-col justify-between min-h-[148px] transition-transform duration-200 sm:rotate-2 lg:rotate-1 lg:-translate-y-1 hover:rotate-0 hover:-translate-y-1">
            <span className="tape-strip" aria-hidden="true" />
            <div className="pt-2 space-y-1">
              <div className="font-mono text-2xl font-bold text-foreground tracking-tight">
                ~45s
              </div>
              <p className="text-xs text-foreground/85 leading-snug">
                ~45s matching time for 100k rows in local testing (excludes file import)
              </p>
            </div>
            <p className="text-[11px] font-medium text-foreground/80 pt-3">Matching speed</p>
          </div>

          {/* Card 5: Append-Only Audit */}
          <div className="relative rounded-2xl bg-pastel-mauve border border-border/70 p-4 shadow-sm flex flex-col justify-between min-h-[148px] transition-transform duration-200 sm:-rotate-2 lg:rotate-3 lg:translate-y-1 hover:rotate-0 hover:-translate-y-1">
            <span className="tape-strip" aria-hidden="true" />
            <div className="pt-2 space-y-1">
              <div className="font-mono text-2xl font-bold text-foreground tracking-tight">10</div>
              <p className="text-xs text-foreground/85 leading-snug">
                Audit event types logged permanently — never edited or deleted
              </p>
            </div>
            <p className="text-[11px] font-medium text-foreground/80 pt-3">Audit trail</p>
          </div>

          {/* Card 6: Streamed CSV Export */}
          <div className="relative rounded-2xl bg-pastel-lavender border border-border/70 p-4 shadow-sm flex flex-col justify-between min-h-[148px] transition-transform duration-200 sm:rotate-3 lg:rotate-6 lg:translate-y-4 hover:rotate-0 hover:-translate-y-1">
            <span className="tape-strip" aria-hidden="true" />
            <div className="pt-2 space-y-1">
              <div className="font-mono text-2xl font-bold text-foreground tracking-tight">
                ~500 ms
              </div>
              <p className="text-xs text-foreground/85 leading-snug">
                Streamed CSV report download for 59,000 result rows
              </p>
            </div>
            <p className="text-[11px] font-medium text-foreground/80 pt-3">CSV export</p>
          </div>
        </div>

        {/* Centered Italic Serif Headline + CTA */}
        <div className="text-center max-w-2xl mx-auto space-y-5">
          <h1 className="font-serif italic text-4xl sm:text-5xl lg:text-[3.5rem] font-normal tracking-tight text-foreground leading-[1.08]">
            Bank statements &amp; ledgers,
            <br />
            <span className="relative inline-block">
              reconciled clearly.
              <svg
                aria-hidden="true"
                viewBox="0 0 260 14"
                fill="none"
                className="w-full h-3 mt-0.5 text-accent"
                preserveAspectRatio="none"
              >
                <path
                  d="M3 10.5C68 3.5 190 2.5 257 9.5"
                  stroke="currentColor"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-xl mx-auto">
            Match bank statement CSVs against internal accounting ledgers in INR through 12
            deterministic rules — surfacing exact matches, timing variances, and missing records.
          </p>

          <div className="pt-1 flex flex-col items-center gap-2.5">
            <Button
              size="lg"
              onClick={openLoginModal}
              className="rounded-full h-11 px-7 text-sm font-semibold gap-2 bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm"
            >
              <LogIn className="h-4 w-4" />
              Sign In to ReconcileX
            </Button>
            <p className="text-xs text-muted-foreground">
              Your workspace role is assigned automatically after sign in.
            </p>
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
