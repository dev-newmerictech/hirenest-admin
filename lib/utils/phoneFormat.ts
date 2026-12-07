/**
 * Formats candidate country code and phone digits cleanly for admin tables and Excel exports,
 * defensively repairing any legacy multi-digit prefix overlaps without masking valid numbers.
 */
export function formatCandidatePhone(
  countryCode?: number | string | null,
  phone?: string | null,
): string {
  if (!phone) return "";

  const trimmed = String(phone).trim();
  if (!trimmed) return "";

  if (trimmed.startsWith("+")) {
    return trimmed;
  }

  const digitsOnly = trimmed.replace(/\D/g, "");
  if (!digitsOnly) return trimmed;

  const rawCc =
    countryCode !== undefined && countryCode !== null
      ? String(countryCode).replace(/\D/g, "")
      : "";

  // Repair legacy greedy 4-digit regex corruption (e.g. cc=9194, phone=919494735454)
  if (rawCc.length > 3 && digitsOnly.length >= 12) {
    if (digitsOnly.startsWith("91") && digitsOnly.length === 12) {
      return `+91 ${digitsOnly.slice(2)}`;
    }
    if (digitsOnly.startsWith("910") && digitsOnly.length === 13) {
      return `+91 ${digitsOnly.slice(3)}`;
    }
    if (digitsOnly.startsWith("10") && digitsOnly.length === 12) {
      return `+1 ${digitsOnly.slice(2)}`;
    }
  }

  // Strip redundant country code already prepended to a >10 digit mobileNumber
  if (rawCc && digitsOnly.length > 10 && digitsOnly.startsWith(rawCc)) {
    const national = digitsOnly
      .slice(rawCc.length)
      .replace(/^0+(?=\d{10}$)/, "");
    if (national.length >= 7) {
      return `+${rawCc} ${national}`;
    }
  }

  if (rawCc && rawCc.length <= 3) {
    return `+${rawCc} ${digitsOnly}`;
  }

  return digitsOnly;
}
