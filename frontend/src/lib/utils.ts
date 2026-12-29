import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { MATCHING_RULES } from "./matching-rules";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const indianIntegerFormatter = new Intl.NumberFormat("en-IN");
const indianCurrencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

/** Format counts and whole numbers using Indian digit grouping (e.g. 59,476). */
export function formatIndianNumber(value?: number | null): string {
  const numericValue = value !== undefined && value !== null ? value : 0;
  return indianIntegerFormatter.format(numericValue);
}

/** Format monetary values in Indian Rupees (e.g. ₹1,24,500.00). */
export function formatInr(value?: number | null): string {
  const numericValue = value !== undefined && value !== null ? value : 0;
  return indianCurrencyFormatter.format(numericValue);
}

const OUTCOME_LABELS: Record<string, string> = {
  EXACT_MATCH: "Exact match",
  DATE_MISMATCH: "Date variance",
  AMOUNT_MISMATCH: "Amount variance",
  BATCH_SETTLEMENT: "Batch settlement",
  REFUND_MATCH: "Refund match",
  REFUND_PENDING_BANK: "Refund pending bank",
  BANK_SERVICE_CHARGE: "Bank service charge",
  IGNORED_FAILED_STATUS: "Ignored failed order",
  INTERNAL_DUPLICATE_DETECTED: "Internal duplicate",
  BANK_DUPLICATE_DETECTED: "Bank duplicate",
  UNEXPECTED_BANK_DEBIT: "Unexpected bank debit",
  MISSING_IN_BANK: "Missing in bank",
  MISSING_IN_INTERNAL: "Missing in internal",
};

/** Client-friendly label for reconciliation outcome codes while keeping raw codes in state. */
export function getOutcomeLabel(resultType: string): string {
  return OUTCOME_LABELS[resultType] ?? resultType;
}

export type OutcomeTone = "exact" | "tolerance" | "missing" | "neutral";

/** Semantic status tone for match outcomes: green = matched, amber = tolerance, red = missing/rejected. */
export function getOutcomeTone(resultType: string): OutcomeTone {
  if (resultType === "EXACT_MATCH") {
    return "exact";
  }
  if (
    resultType === "DATE_MISMATCH" ||
    resultType === "AMOUNT_MISMATCH" ||
    resultType === "BATCH_SETTLEMENT" ||
    resultType === "REFUND_MATCH" ||
    resultType === "REFUND_PENDING_BANK"
  ) {
    return "tolerance";
  }
  if (
    resultType === "MISSING_IN_BANK" ||
    resultType === "MISSING_IN_INTERNAL" ||
    resultType === "UNEXPECTED_BANK_DEBIT" ||
    resultType === "INTERNAL_DUPLICATE_DETECTED" ||
    resultType === "BANK_DUPLICATE_DETECTED"
  ) {
    return "missing";
  }
  return "neutral";
}

const AUDIT_EVENT_LABELS: Record<string, string> = {
  RUN_STARTED: "Run started",
  RUN_COMPLETED: "Run completed",
  RUN_FAILED: "Run failed",
  IMPORT_STARTED: "Import started",
  IMPORT_COMPLETED: "Import completed",
  IMPORT_FAILED: "Import failed",
  IMPORT_DUPLICATE_REJECTED: "Duplicate import rejected",
  MATCH_DECISION: "Match decision",
  USER_CREATED: "User created",
  LOGIN_FAILED: "Failed sign-in",
};

/** Client-friendly label for audit event codes. */
export function getAuditEventLabel(eventType: string): string {
  return AUDIT_EVENT_LABELS[eventType] ?? eventType;
}

/** Format an ISO date or timestamp as dd/mm/yyyy (e.g. 30/12/2026). */
export function formatDateDdMmYyyy(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

/** Format an ISO timestamp with date (including year) and time for table cells. */
export function formatDateTimeWithYear(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

const RULE_LABELS_BY_CLASS: Record<string, string> = Object.fromEntries(
  MATCHING_RULES.map((rule) => [rule.ruleClass, rule.label]),
);

/** Map backend rule class name (e.g. ExactMatchRule) to a readable label. */
export function getRuleLabel(ruleName?: string | null): string {
  if (!ruleName) return "—";
  return RULE_LABELS_BY_CLASS[ruleName] ?? ruleName;
}

/** Turn audit event JSON/raw details into a readable summary sentence for table rows. */
export function formatAuditDetailsSummary(
  eventType: string,
  rawDetails?: string | null,
): string {
  if (!rawDetails || !rawDetails.trim()) return "—";

  let parsed: Record<string, unknown> | null = null;
  try {
    const candidate = JSON.parse(rawDetails) as unknown;
    if (candidate && typeof candidate === "object" && !Array.isArray(candidate)) {
      parsed = candidate as Record<string, unknown>;
    }
  } catch {
    return rawDetails;
  }

  if (!parsed) return rawDetails;

  const str = (key: string) => {
    const val = parsed?.[key];
    return val !== undefined && val !== null && String(val).trim() !== ""
      ? String(val)
      : null;
  };
  const num = (key: string) => {
    const val = parsed?.[key];
    return typeof val === "number" ? formatIndianNumber(val) : null;
  };

  if (eventType.startsWith("IMPORT_")) {
    const fileName = str("fileName") ?? str("filename");
    const fileType = str("fileType");
    const total = num("totalRows");
    const inserted = num("insertedRows");
    const reason = str("reason") ?? str("error") ?? str("message");

    if (eventType === "IMPORT_DUPLICATE_REJECTED") {
      const importId = str("existingImportId") ?? str("importId");
      return `Blocked duplicate upload${fileName ? ` of ${fileName}` : ""}${importId ? ` (existing Import #${importId})` : ""}.`;
    }
    if (eventType === "IMPORT_FAILED") {
      return `Import failed${fileName ? ` for ${fileName}` : ""}${reason ? `: ${reason}` : "."}`;
    }
    if (fileName || inserted || total) {
      const kind =
        fileType === "BANK_STATEMENT"
          ? "bank statement"
          : fileType === "INTERNAL_TRANSACTIONS"
            ? "internal ledger"
            : "file";
      const counts = [
        total ? `${total} rows read` : null,
        inserted ? `${inserted} inserted` : null,
      ]
        .filter(Boolean)
        .join(", ");
      return `Processed ${kind}${fileName ? ` ${fileName}` : ""}${counts ? ` (${counts})` : ""}.`;
    }
  }

  if (eventType.startsWith("RUN_")) {
    const bankId = str("bankImportId");
    const internalId = str("internalImportId");
    const totalResults = num("totalResults");
    const reason = str("reason") ?? str("error") ?? str("message");

    if (eventType === "RUN_STARTED" && (bankId || internalId)) {
      return `Started matching Bank #${bankId ?? "?"} against Internal #${internalId ?? "?"}.`;
    }
    if (eventType === "RUN_COMPLETED") {
      return `Completed reconciliation${totalResults ? ` with ${totalResults} result rows` : ""}.`;
    }
    if (eventType === "RUN_FAILED") {
      return `Reconciliation run failed${reason ? `: ${reason}` : "."}`;
    }
  }

  if (eventType === "MATCH_DECISION") {
    const resultId = str("resultId");
    const ruleName = str("ruleName");
    const resultType = str("resultType");
    const outcome = resultType ? getOutcomeLabel(resultType) : null;
    const rule = ruleName ? getRuleLabel(ruleName) : null;
    if (outcome || rule) {
      return `Classified as ${outcome ?? "match"}${rule ? ` using ${rule}` : ""}${resultId ? ` (Result #${resultId})` : ""}.`;
    }
  }

  if (eventType === "USER_CREATED") {
    const username = str("username");
    const role = str("role");
    if (username) {
      return `Created user ${username}${role ? ` with ${role} role` : ""}.`;
    }
  }

  if (eventType === "LOGIN_FAILED") {
    const username = str("username");
    return `Failed sign-in attempt${username ? ` for ${username}` : ""}.`;
  }

  const parts = Object.entries(parsed).map(([k, v]) => `${k}: ${String(v)}`);
  return parts.length > 0 ? parts.join(" • ") : rawDetails;
}
