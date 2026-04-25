/** DD-MM-YYYY */
const MIS_DATE_RE = /^\d{2}-\d{2}-\d{4}$/;

export function parseMisDate(value: unknown, field: string): string {
  if (typeof value !== "string" || !MIS_DATE_RE.test(value)) {
    throw new Error(`${field} must be DD-MM-YYYY`);
  }
  return value;
}

export function parseMobileNumber(value: unknown): string {
  if (typeof value !== "string" || !/^\d{10,15}$/.test(value)) {
    throw new Error("mobileNumber must be 10–15 digits");
  }
  return value;
}

export function parseMainUniqueId(value: unknown): string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new Error("mainUniqueId is required");
  }
  return value.trim();
}
