import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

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
