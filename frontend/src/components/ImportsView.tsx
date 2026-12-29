import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import {
  uploadBankStatementApi,
  uploadInternalTransactionsApi,
  type FileImportResult,
} from "@/lib/api";
import {
  BANK_REQUIRED_HEADERS,
  INTERNAL_REQUIRED_HEADERS,
} from "@/lib/matching-rules";
import { formatIndianNumber } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  UploadCloud,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  PlayCircle,
  AlertCircle,
  ShieldAlert,
  Loader2,
  Hash,
  Database,
  Check,
} from "lucide-react";
import { AuthModal } from "./AuthModal";

export type UploadStage =
  | "IDLE"
  | "FILE_SELECTED"
  | "CALCULATING_SHA256"
  | "UPLOADING"
  | "VALIDATING"
  | "PERSISTING"
  | "COMPLETED";

interface ImportsViewProps {
  onProceedToRun: (bankImportId: number, internalImportId: number) => void;
}

export function ImportsView({ onProceedToRun }: ImportsViewProps) {
  const { token, isAdmin, isAuthenticated } = useAuth();
  const [authModalOpen, setAuthModalOpen] = useState(false);

  // Bank Statement state
  const [bankFile, setBankFile] = useState<File | null>(null);
  const [bankStage, setBankStage] = useState<UploadStage>("IDLE");
  const [bankSha256, setBankSha256] = useState<string | null>(null);
  const [bankResult, setBankResult] = useState<FileImportResult | null>(null);
  const [bankError, setBankError] = useState<string | null>(null);
  const [isBankDragOver, setIsBankDragOver] = useState(false);

  // Internal Transactions state
  const [internalFile, setInternalFile] = useState<File | null>(null);
  const [internalStage, setInternalStage] = useState<UploadStage>("IDLE");
  const [internalSha256, setInternalSha256] = useState<string | null>(null);
  const [internalResult, setInternalResult] = useState<FileImportResult | null>(null);
  const [internalError, setInternalError] = useState<string | null>(null);
  const [isInternalDragOver, setIsInternalDragOver] = useState(false);

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const calculateClientSha256 = async (file: File): Promise<string> => {
    const buffer = await file.arrayBuffer();
    const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
  };

  const handleBankUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bankFile) return;
    setBankError(null);
    setBankResult(null);

    try {
      setBankStage("CALCULATING_SHA256");
      const hash = await calculateClientSha256(bankFile);
      setBankSha256(hash);

      setBankStage("UPLOADING");
      const progressTimer = setTimeout(() => {
        setBankStage("VALIDATING");
        setTimeout(() => {
          setBankStage("PERSISTING");
        }, 1200);
      }, 1000);

      const res = await uploadBankStatementApi(bankFile, token);
      clearTimeout(progressTimer);

      setBankResult(res);
      setBankStage("COMPLETED");
    } catch (err: unknown) {
      setBankError(err instanceof Error ? err.message : "Bank statement ingestion failed");
      setBankStage("FILE_SELECTED");
    }
  };

  const handleInternalUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!internalFile) return;
    setInternalError(null);
    setInternalResult(null);

    try {
      setInternalStage("CALCULATING_SHA256");
      const hash = await calculateClientSha256(internalFile);
      setInternalSha256(hash);

      setInternalStage("UPLOADING");
      const progressTimer = setTimeout(() => {
        setInternalStage("VALIDATING");
        setTimeout(() => {
          setInternalStage("PERSISTING");
        }, 1200);
      }, 1000);

      const res = await uploadInternalTransactionsApi(internalFile, token);
      clearTimeout(progressTimer);

      setInternalResult(res);
      setInternalStage("COMPLETED");
    } catch (err: unknown) {
      setInternalError(err instanceof Error ? err.message : "Internal transactions ingestion failed");
      setInternalStage("FILE_SELECTED");
    }
  };

  const bankReady =
    bankResult != null &&
    bankResult.data.importId != null &&
    bankResult.data.insertedRows > 0;

  const internalReady =
    internalResult != null &&
    internalResult.data.importId != null &&
    internalResult.data.insertedRows > 0;

  const canRunReconciliation = bankReady && internalReady;

  const bankPoisoned =
    bankResult != null &&
    bankResult.isDuplicate &&
    bankResult.data.insertedRows === 0;

  const internalPoisoned =
    internalResult != null &&
    internalResult.isDuplicate &&
    internalResult.data.insertedRows === 0;

  const renderStageStepper = (currentStage: UploadStage, hash: string | null) => {
    const stages: { stage: UploadStage; label: string; desc: string }[] = [
      { stage: "FILE_SELECTED", label: "1. File Selected", desc: "Local CSV chosen" },
      { stage: "CALCULATING_SHA256", label: "2. File Fingerprint", desc: "Duplicate check" },
      { stage: "UPLOADING", label: "3. Uploading", desc: "Streaming file" },
      { stage: "VALIDATING", label: "4. Validating CSV", desc: "Columns & format" },
      { stage: "PERSISTING", label: "5. Saving Rows", desc: "Writing records" },
      { stage: "COMPLETED", label: "6. Ingested", desc: "Ready to match" },
    ];

    const getStageIndex = (st: UploadStage): number => {
      switch (st) {
        case "FILE_SELECTED": return 0;
        case "CALCULATING_SHA256": return 1;
        case "UPLOADING": return 2;
        case "VALIDATING": return 3;
        case "PERSISTING": return 4;
        case "COMPLETED": return 5;
        default: return -1;
      }
    };

    const currentIndex = getStageIndex(currentStage);
    if (currentIndex < 0) return null;

    return (
      <div className="p-3 rounded-lg border border-border bg-secondary/40 space-y-2">
        <div className="flex items-center justify-between text-[11px] font-mono text-muted-foreground">
          <span className="font-semibold text-foreground font-sans">Upload Progress</span>
          <span>Step {currentIndex + 1} of 6</span>
        </div>
        <div className="grid grid-cols-6 gap-1">
          {stages.map((s, idx) => {
            const isDone = idx < currentIndex || currentStage === "COMPLETED";
            const isActive = idx === currentIndex && currentStage !== "COMPLETED";
            return (
              <div
                key={s.stage}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  isDone
                    ? "bg-primary"
                    : isActive
                    ? "bg-ring animate-pulse"
                    : "bg-border"
                }`}
              />
            );
          })}
        </div>
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-foreground flex items-center gap-1.5">
            {currentStage === "COMPLETED" ? (
              <Check className="h-3 w-3 text-foreground" />
            ) : (
              <Loader2 className="h-3 w-3 animate-spin text-foreground" />
            )}
            <span>
              {stages[currentIndex]?.label}: {stages[currentIndex]?.desc}
            </span>
          </span>
          {hash && (
            <span
              className="text-muted-foreground font-mono text-[10px] truncate max-w-[110px]"
              title={hash}
            >
              #{hash.substring(0, 8)}...
            </span>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border pb-4">
        <div className="space-y-1">
          <h1 className="font-serif italic text-2xl sm:text-3xl font-normal tracking-tight text-foreground">
            Ledger Ingestion
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Upload bank statements and internal accounting CSV files with automatic duplicate protection.
          </p>
        </div>
      </div>

      {/* Permission Restriction Callout */}
      {!isAdmin && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-border bg-secondary/70 text-foreground text-xs">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="h-4 w-4 shrink-0 text-foreground" />
            <div>
              <span className="font-semibold">Admin access required:</span>{" "}
              <span className="text-muted-foreground">
                {isAuthenticated
                  ? "Your current account has VIEWER permissions. File ingestion requires an ADMIN role."
                  : "Sign in with an ADMIN account to upload transaction datasets."}
              </span>
            </div>
          </div>
          <Button
            size="sm"
            onClick={() => setAuthModalOpen(true)}
            className="h-8 text-xs bg-primary hover:bg-primary/90 text-primary-foreground shrink-0 self-start sm:self-auto"
          >
            Sign In
          </Button>
        </div>
      )}

      {/* Poisoned Import Re-upload Warning Banner */}
      {(bankPoisoned || internalPoisoned) && (
        <div className="flex flex-col sm:flex-row sm:items-start gap-3 p-4 rounded-xl border border-match-missing/30 bg-match-missing/10 text-match-missing text-xs">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-semibold block">Re-upload Required — Empty Import Detected</span>
            <p className="leading-relaxed">
              {bankPoisoned && internalPoisoned
                ? `Import #${bankResult!.data.importId} (Bank) and Import #${internalResult!.data.importId} (Internal) both have 0 rows stored from an incomplete upload.`
                : bankPoisoned
                ? `Import #${bankResult!.data.importId} (Bank Statement) has 0 rows stored from an incomplete upload.`
                : `Import #${internalResult!.data.importId} (Internal Ledger) has 0 rows stored from an incomplete upload.`}
              {" "}Re-upload the same CSV file(s) to clear the partial state and ingest all rows.
            </p>
          </div>
        </div>
      )}

      {/* Reconciliation Pipeline Ready Banner */}
      {canRunReconciliation && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-border bg-accent/50 text-foreground text-xs">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-match-exact" />
            <div>
              <span className="font-semibold">Both ledgers are ready.</span>{" "}
              <span className="text-muted-foreground">
                Bank Statement #{bankResult?.data.importId} ({formatIndianNumber(bankResult?.data.insertedRows)} rows) and Internal Ledger #{internalResult?.data.importId} ({formatIndianNumber(internalResult?.data.insertedRows)} rows) can now be matched.
              </span>
            </div>
          </div>
          <Button
            size="sm"
            onClick={() =>
              onProceedToRun(bankResult!.data.importId, internalResult!.data.importId)
            }
            className="h-8 text-xs font-semibold gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground shrink-0"
          >
            <PlayCircle className="h-3.5 w-3.5" />
            <span>Continue to matching</span>
          </Button>
        </div>
      )}

      {/* Ingestion Columns Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Column 1: Bank Statement */}
        <div className="rounded-xl border border-border bg-card p-5 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-border pb-3 gap-2">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-lg bg-secondary border border-border flex items-center justify-center text-foreground shrink-0">
                  <FileSpreadsheet className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-foreground">1. Bank Statement Ledger</h2>
                  <span className="text-[11px] text-muted-foreground">External Banking Partner Statement</span>
                </div>
              </div>
              <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-full border border-border bg-secondary text-secondary-foreground shrink-0">
                External Feed
              </span>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-medium text-foreground">Required CSV Columns:</span>
              <div className="flex flex-wrap gap-1.5 text-[11px] font-mono text-muted-foreground">
                {BANK_REQUIRED_HEADERS.map((h) => (
                  <span key={h} className="px-1.5 py-0.5 rounded border border-border bg-background text-foreground/85">
                    {h}
                  </span>
                ))}
              </div>
            </div>

            <form onSubmit={(e) => void handleBankUpload(e)} className="space-y-3 pt-1">
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  if (isAdmin) setIsBankDragOver(true);
                }}
                onDragLeave={() => setIsBankDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsBankDragOver(false);
                  if (!isAdmin) return;
                  const files = e.dataTransfer.files;
                  if (files && files[0] && files[0].name.endsWith(".csv")) {
                    setBankFile(files[0]);
                    setBankStage("FILE_SELECTED");
                    setBankResult(null);
                  }
                }}
                className={`relative flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-xl transition-all text-center ${
                  isBankDragOver
                    ? "border-ring bg-accent/40"
                    : "border-border hover:border-ring/60 bg-background/60"
                } ${!isAdmin ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}
              >
                <input
                  type="file"
                  id="bank-file-input"
                  accept=".csv"
                  disabled={!isAdmin || (bankStage !== "IDLE" && bankStage !== "FILE_SELECTED" && bankStage !== "COMPLETED")}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                  onChange={(e) => {
                    const f = e.target.files?.[0] || null;
                    setBankFile(f);
                    setBankStage(f ? "FILE_SELECTED" : "IDLE");
                    setBankResult(null);
                  }}
                />
                <UploadCloud className="h-7 w-7 text-muted-foreground mb-2" />
                <span className="text-xs font-medium text-foreground">
                  {bankFile ? bankFile.name : "Choose CSV or drag & drop"}
                </span>
                <span className="text-[11px] text-muted-foreground mt-0.5 font-mono">
                  {bankFile ? `${formatFileSize(bankFile.size)} • Click to replace` : "Comma-separated statement format (up to 50 MB)"}
                </span>
              </div>

              {!bankResult?.isDuplicate && renderStageStepper(bankStage, bankSha256)}

              {bankError && (
                <div className="flex items-start gap-2 p-3 text-xs rounded-lg bg-match-missing/10 text-match-missing border border-match-missing/25">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{bankError}</span>
                </div>
              )}

              <Button
                type="submit"
                disabled={
                  !isAdmin ||
                  !bankFile ||
                  (bankStage !== "IDLE" && bankStage !== "FILE_SELECTED" && bankStage !== "COMPLETED")
                }
                className="w-full h-9 text-xs font-semibold gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                {bankStage === "CALCULATING_SHA256" ? (
                  <>
                    <Hash className="h-4 w-4 animate-spin" />
                    Checking File Fingerprint...
                  </>
                ) : bankStage === "UPLOADING" || bankStage === "VALIDATING" || bankStage === "PERSISTING" ? (
                  <>
                    <Database className="h-4 w-4 animate-pulse" />
                    Ingesting Bank Statement...
                  </>
                ) : (
                  <>
                    <UploadCloud className="h-4 w-4" />
                    Ingest Bank Statement
                  </>
                )}
              </Button>
            </form>
          </div>

          {/* Ingestion Telemetry Output */}
          {bankResult && (
            <div className="mt-4 p-3.5 rounded-lg border border-border bg-background/70 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  {bankResult.isDuplicate ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-match-missing bg-match-missing/10 border border-match-missing/25 px-2 py-0.5 rounded-full">
                      <AlertTriangle className="h-3 w-3" />
                      {bankResult.data.insertedRows > 0
                        ? `Already uploaded, Import #${bankResult.data.importId} is ready`
                        : `Duplicate rejected: Import #${bankResult.data.importId}`}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-foreground bg-secondary border border-border px-2 py-0.5 rounded-full">
                      <CheckCircle2 className="h-3 w-3 text-match-exact" />
                      Ingestion Complete
                    </span>
                  )}
                </div>
                <span className="font-mono text-xs font-semibold text-foreground">
                  Import #{bankResult.data.importId}
                </span>
              </div>

              {bankResult.isDuplicate && (
                <div className={`text-[11px] p-2.5 rounded-md leading-relaxed border ${
                  bankResult.data.insertedRows === 0
                    ? "text-match-missing bg-match-missing/10 border-match-missing/25"
                    : "text-foreground bg-secondary/70 border-border"
                }`}>
                  {bankResult.data.insertedRows === 0 ? (
                    <span>
                      <strong>Action Required:</strong> This import has 0 rows stored from an incomplete upload. Re-upload this same CSV file to clear it and re-ingest all rows.
                    </span>
                  ) : (
                    <span>
                      Already uploaded, Import #{bankResult.data.importId} is ready ({formatIndianNumber(bankResult.data.insertedRows)} rows). Duplicate upload was blocked to prevent double-counting.
                    </span>
                  )}
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs font-mono">
                <div className="p-2 rounded-md bg-card border border-border">
                  <div className="text-[10px] text-muted-foreground uppercase font-sans">Total</div>
                  <div className="font-semibold text-foreground mt-0.5 tabular-nums">
                    {formatIndianNumber(bankResult.data.totalRows)}
                  </div>
                </div>
                <div className="p-2 rounded-md bg-card border border-border">
                  <div className="text-[10px] text-muted-foreground uppercase font-sans">
                    {bankResult.isDuplicate ? "Original Rows" : "Inserted"}
                  </div>
                  <div className="font-semibold text-foreground mt-0.5 tabular-nums">
                    {formatIndianNumber(bankResult.data.insertedRows)}
                  </div>
                </div>
                <div className="p-2 rounded-md bg-card border border-border">
                  <div className="text-[10px] text-muted-foreground uppercase font-sans">Skipped</div>
                  <div className="font-semibold text-muted-foreground mt-0.5 tabular-nums">
                    {formatIndianNumber(bankResult.data.skippedRows)}
                  </div>
                </div>
                <div className="p-2 rounded-md bg-card border border-border">
                  <div className="text-[10px] text-muted-foreground uppercase font-sans">Invalid</div>
                  <div className={`font-semibold mt-0.5 tabular-nums ${bankResult.data.invalidRows > 0 ? "text-match-missing" : "text-foreground"}`}>
                    {formatIndianNumber(bankResult.data.invalidRows)}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Column 2: Internal Accounting Ledger */}
        <div className="rounded-xl border border-border bg-card p-5 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-border pb-3 gap-2">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-lg bg-secondary border border-border flex items-center justify-center text-foreground shrink-0">
                  <FileSpreadsheet className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-foreground">2. Internal Accounting Ledger</h2>
                  <span className="text-[11px] text-muted-foreground">Order System &amp; Internal Payments</span>
                </div>
              </div>
              <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-full border border-border bg-secondary text-secondary-foreground shrink-0">
                System Ledger
              </span>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-medium text-foreground">Required CSV Columns:</span>
              <div className="flex flex-wrap gap-1.5 text-[11px] font-mono text-muted-foreground">
                {INTERNAL_REQUIRED_HEADERS.map((h) => (
                  <span key={h} className="px-1.5 py-0.5 rounded border border-border bg-background text-foreground/85">
                    {h}
                  </span>
                ))}
              </div>
            </div>

            <form onSubmit={(e) => void handleInternalUpload(e)} className="space-y-3 pt-1">
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  if (isAdmin) setIsInternalDragOver(true);
                }}
                onDragLeave={() => setIsInternalDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsInternalDragOver(false);
                  if (!isAdmin) return;
                  const files = e.dataTransfer.files;
                  if (files && files[0] && files[0].name.endsWith(".csv")) {
                    setInternalFile(files[0]);
                    setInternalStage("FILE_SELECTED");
                    setInternalResult(null);
                  }
                }}
                className={`relative flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-xl transition-all text-center ${
                  isInternalDragOver
                    ? "border-ring bg-accent/40"
                    : "border-border hover:border-ring/60 bg-background/60"
                } ${!isAdmin ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}
              >
                <input
                  type="file"
                  id="internal-file-input"
                  accept=".csv"
                  disabled={!isAdmin || (internalStage !== "IDLE" && internalStage !== "FILE_SELECTED" && internalStage !== "COMPLETED")}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                  onChange={(e) => {
                    const f = e.target.files?.[0] || null;
                    setInternalFile(f);
                    setInternalStage(f ? "FILE_SELECTED" : "IDLE");
                    setInternalResult(null);
                  }}
                />
                <UploadCloud className="h-7 w-7 text-muted-foreground mb-2" />
                <span className="text-xs font-medium text-foreground">
                  {internalFile ? internalFile.name : "Choose CSV or drag & drop"}
                </span>
                <span className="text-[11px] text-muted-foreground mt-0.5 font-mono">
                  {internalFile ? `${formatFileSize(internalFile.size)} • Click to replace` : "Comma-separated ledger format (up to 50 MB)"}
                </span>
              </div>

              {!internalResult?.isDuplicate && renderStageStepper(internalStage, internalSha256)}

              {internalError && (
                <div className="flex items-start gap-2 p-3 text-xs rounded-lg bg-match-missing/10 text-match-missing border border-match-missing/25">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{internalError}</span>
                </div>
              )}

              <Button
                type="submit"
                disabled={
                  !isAdmin ||
                  !internalFile ||
                  (internalStage !== "IDLE" && internalStage !== "FILE_SELECTED" && internalStage !== "COMPLETED")
                }
                className="w-full h-9 text-xs font-semibold gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                {internalStage === "CALCULATING_SHA256" ? (
                  <>
                    <Hash className="h-4 w-4 animate-spin" />
                    Checking File Fingerprint...
                  </>
                ) : internalStage === "UPLOADING" || internalStage === "VALIDATING" || internalStage === "PERSISTING" ? (
                  <>
                    <Database className="h-4 w-4 animate-pulse" />
                    Ingesting Internal Transactions...
                  </>
                ) : (
                  <>
                    <UploadCloud className="h-4 w-4" />
                    Ingest Internal Transactions
                  </>
                )}
              </Button>
            </form>
          </div>

          {/* Ingestion Telemetry Output */}
          {internalResult && (
            <div className="mt-4 p-3.5 rounded-lg border border-border bg-background/70 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  {internalResult.isDuplicate ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-match-missing bg-match-missing/10 border border-match-missing/25 px-2 py-0.5 rounded-full">
                      <AlertTriangle className="h-3 w-3" />
                      {internalResult.data.insertedRows > 0
                        ? `Already uploaded, Import #${internalResult.data.importId} is ready`
                        : `Duplicate rejected: Import #${internalResult.data.importId}`}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-foreground bg-secondary border border-border px-2 py-0.5 rounded-full">
                      <CheckCircle2 className="h-3 w-3 text-match-exact" />
                      Ingestion Complete
                    </span>
                  )}
                </div>
                <span className="font-mono text-xs font-semibold text-foreground">
                  Import #{internalResult.data.importId}
                </span>
              </div>

              {internalResult.isDuplicate && (
                <div className={`text-[11px] p-2.5 rounded-md leading-relaxed border ${
                  internalResult.data.insertedRows === 0
                    ? "text-match-missing bg-match-missing/10 border-match-missing/25"
                    : "text-foreground bg-secondary/70 border-border"
                }`}>
                  {internalResult.data.insertedRows === 0 ? (
                    <span>
                      <strong>Action Required:</strong> This import has 0 rows stored from an incomplete upload. Re-upload this same CSV file to clear it and re-ingest all rows.
                    </span>
                  ) : (
                    <span>
                      Already uploaded, Import #{internalResult.data.importId} is ready ({formatIndianNumber(internalResult.data.insertedRows)} rows). Duplicate upload was blocked to prevent double-counting.
                    </span>
                  )}
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs font-mono">
                <div className="p-2 rounded-md bg-card border border-border">
                  <div className="text-[10px] text-muted-foreground uppercase font-sans">Total</div>
                  <div className="font-semibold text-foreground mt-0.5 tabular-nums">
                    {formatIndianNumber(internalResult.data.totalRows)}
                  </div>
                </div>
                <div className="p-2 rounded-md bg-card border border-border">
                  <div className="text-[10px] text-muted-foreground uppercase font-sans">
                    {internalResult.isDuplicate ? "Original Rows" : "Inserted"}
                  </div>
                  <div className="font-semibold text-foreground mt-0.5 tabular-nums">
                    {formatIndianNumber(internalResult.data.insertedRows)}
                  </div>
                </div>
                <div className="p-2 rounded-md bg-card border border-border">
                  <div className="text-[10px] text-muted-foreground uppercase font-sans">Skipped</div>
                  <div className="font-semibold text-muted-foreground mt-0.5 tabular-nums">
                    {formatIndianNumber(internalResult.data.skippedRows)}
                  </div>
                </div>
                <div className="p-2 rounded-md bg-card border border-border">
                  <div className="text-[10px] text-muted-foreground uppercase font-sans">Invalid</div>
                  <div className={`font-semibold mt-0.5 tabular-nums ${internalResult.data.invalidRows > 0 ? "text-match-missing" : "text-foreground"}`}>
                    {formatIndianNumber(internalResult.data.invalidRows)}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <AuthModal open={authModalOpen} onOpenChange={setAuthModalOpen} />
    </div>
  );
}
