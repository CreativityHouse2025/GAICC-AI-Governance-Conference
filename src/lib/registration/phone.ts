/**
 * Phone numbers for the registration form: a country picker plus the local
 * number, stored together as one string ("+973 3600 1234").
 *
 * Why: people paste or AutoFill their number in local form ("36001234"). With a
 * single free-text field that only knew Malaysian numbers, a Bahraini number
 * without "+973" was simply rejected. Shared by the browser (picker, live
 * checks) and the server (validate.ts), so both read a number the same way.
 */

export type Country = { iso: string; name: string; code: string };

/** Malaysia first (the event is in Kuala Lumpur), then the region, then A–Z. */
export const COUNTRIES: readonly Country[] = [
  { iso: "MY", name: "Malaysia", code: "60" },
  { iso: "SG", name: "Singapore", code: "65" },
  { iso: "ID", name: "Indonesia", code: "62" },
  { iso: "BN", name: "Brunei", code: "673" },
  { iso: "TH", name: "Thailand", code: "66" },
  { iso: "PH", name: "Philippines", code: "63" },
  { iso: "VN", name: "Vietnam", code: "84" },
  { iso: "BH", name: "Bahrain", code: "973" },
  { iso: "SA", name: "Saudi Arabia", code: "966" },
  { iso: "AE", name: "United Arab Emirates", code: "971" },
  { iso: "QA", name: "Qatar", code: "974" },
  { iso: "KW", name: "Kuwait", code: "965" },
  { iso: "OM", name: "Oman", code: "968" },
  { iso: "AU", name: "Australia", code: "61" },
  { iso: "AT", name: "Austria", code: "43" },
  { iso: "BD", name: "Bangladesh", code: "880" },
  { iso: "BE", name: "Belgium", code: "32" },
  { iso: "KH", name: "Cambodia", code: "855" },
  { iso: "CA", name: "Canada", code: "1" },
  { iso: "CN", name: "China", code: "86" },
  { iso: "DK", name: "Denmark", code: "45" },
  { iso: "EG", name: "Egypt", code: "20" },
  { iso: "FI", name: "Finland", code: "358" },
  { iso: "FR", name: "France", code: "33" },
  { iso: "DE", name: "Germany", code: "49" },
  { iso: "HK", name: "Hong Kong", code: "852" },
  { iso: "IN", name: "India", code: "91" },
  { iso: "IQ", name: "Iraq", code: "964" },
  { iso: "IE", name: "Ireland", code: "353" },
  { iso: "IT", name: "Italy", code: "39" },
  { iso: "JP", name: "Japan", code: "81" },
  { iso: "JO", name: "Jordan", code: "962" },
  { iso: "KE", name: "Kenya", code: "254" },
  { iso: "KR", name: "South Korea", code: "82" },
  { iso: "LA", name: "Laos", code: "856" },
  { iso: "LB", name: "Lebanon", code: "961" },
  { iso: "MO", name: "Macau", code: "853" },
  { iso: "MV", name: "Maldives", code: "960" },
  { iso: "MA", name: "Morocco", code: "212" },
  { iso: "MM", name: "Myanmar", code: "95" },
  { iso: "NP", name: "Nepal", code: "977" },
  { iso: "NL", name: "Netherlands", code: "31" },
  { iso: "NZ", name: "New Zealand", code: "64" },
  { iso: "NG", name: "Nigeria", code: "234" },
  { iso: "NO", name: "Norway", code: "47" },
  { iso: "PK", name: "Pakistan", code: "92" },
  { iso: "PS", name: "Palestine", code: "970" },
  { iso: "PL", name: "Poland", code: "48" },
  { iso: "PT", name: "Portugal", code: "351" },
  { iso: "RU", name: "Russia", code: "7" },
  { iso: "ZA", name: "South Africa", code: "27" },
  { iso: "ES", name: "Spain", code: "34" },
  { iso: "LK", name: "Sri Lanka", code: "94" },
  { iso: "SD", name: "Sudan", code: "249" },
  { iso: "SE", name: "Sweden", code: "46" },
  { iso: "CH", name: "Switzerland", code: "41" },
  { iso: "TW", name: "Taiwan", code: "886" },
  { iso: "TN", name: "Tunisia", code: "216" },
  { iso: "TR", name: "Turkey", code: "90" },
  { iso: "GB", name: "United Kingdom", code: "44" },
  { iso: "US", name: "United States", code: "1" },
  { iso: "YE", name: "Yemen", code: "967" },
];

export const DEFAULT_COUNTRY = "MY";

/** The picker's "type the code yourself" choice, for countries not listed. */
export const OTHER = "OTHER";

const byIso = new Map(COUNTRIES.map((c) => [c.iso, c]));
export const countryByIso = (iso: string) => byIso.get(iso);

/** Codes longest first, so "+973…" matches Bahrain before anything shorter. */
const CODES = [...new Set(COUNTRIES.map((c) => c.code))].sort((a, b) => b.length - a.length);

/** The calling code at the start of these digits (no "+"), if it is one we list. */
export function matchCode(digits: string): string | null {
  return CODES.find((code) => digits.startsWith(code)) ?? null;
}

/**
 * Most local numbers are written with a leading 0 that is dropped after the
 * country code ("012…" → "+60 12…"). Italy keeps it.
 */
function dropTrunkZero(code: string, local: string): string {
  return code !== "39" && local.startsWith("0") ? local.slice(1) : local;
}

/**
 * A phone number in international form ("+97336001234"), or null.
 * Accepts "+973 3600 1234", "00973…", a listed code followed by a local number
 * with its leading 0 ("+60 012-345 6789"), and, as before, Malaysian numbers
 * without a code ("012-345 6789", "60123456789").
 */
export function normalisePhone(raw: string): string | null {
  const compact = raw.replace(/[\s\-(). ]/g, "");
  let digits: string;
  if (compact.startsWith("+")) digits = compact.slice(1);
  else if (compact.startsWith("00")) digits = compact.slice(2);
  else if (compact.startsWith("60")) digits = compact;
  else if (compact.startsWith("0")) digits = `60${compact.slice(1)}`;
  else return null;
  if (!/^\d+$/.test(digits)) return null;
  const code = matchCode(digits);
  if (code) {
    let local = dropTrunkZero(code, digits.slice(code.length));
    // Country picked and then the full number typed again ("+60" + "60123456789").
    if (local.startsWith(code) && local.length - code.length >= 7 && code.length + local.length >= 12) {
      local = local.slice(code.length);
    }
    digits = code + local;
  }
  return /^\d{8,15}$/.test(digits) ? `+${digits}` : null;
}

/** What the picker and the number box show for a stored value. */
export type PhoneParts = { country: string; local: string };

/**
 * Splits a stored value back into picker + number. A value with an unlisted
 * code goes to "Other" with the whole "+…" in the box. A value without "+"
 * (a draft saved before the picker existed) is read as Malaysian.
 */
export function splitPhone(value: string, fallbackCountry: string): PhoneParts {
  const v = value.trimStart();
  if (!v.trim()) return { country: fallbackCountry, local: "" };
  if (!v.startsWith("+")) return { country: DEFAULT_COUNTRY, local: v };
  const digits = v.slice(1).replace(/\D/g, "");
  const code = matchCode(digits);
  if (!code) return { country: OTHER, local: v };
  // "+1" is shared by the US and Canada: keep whichever the person picked.
  const keep = countryByIso(fallbackCountry)?.code === code ? fallbackCountry : undefined;
  const iso = keep ?? COUNTRIES.find((c) => c.code === code)!.iso;
  const afterCode = v.slice(1).replace(/^\s+/, "");
  let i = 0;
  let seen = 0;
  while (i < afterCode.length && seen < code.length) {
    if (/\d/.test(afterCode[i])) seen++;
    i++;
  }
  return { country: iso, local: afterCode.slice(i).trimStart() };
}

/** Joins picker + number into the stored value; empty box → "" (so "required" still works). */
export function joinPhone(country: string, local: string): string {
  // Only the start is trimmed: a space typed at the end must survive the next keystroke.
  const l = local.trimStart();
  if (!l.trim()) return "";
  if (country === OTHER) return l;
  const c = countryByIso(country);
  return c ? `+${c.code} ${l}` : l;
}

/**
 * What to do with text typed or pasted into the number box: a full
 * international number ("+973 3600 1234", "00973…") moves the picker to that
 * country and keeps only the local part in the box.
 */
export function readTyped(text: string, current: string): PhoneParts {
  const t = text.trimStart();
  const intl = t.startsWith("+") ? t.slice(1) : t.startsWith("00") ? t.slice(2) : null;
  if (intl === null) return { country: current === OTHER ? DEFAULT_COUNTRY : current, local: text };
  const digits = intl.replace(/\D/g, "");
  if (!digits) return { country: current, local: text };
  const code = matchCode(digits);
  // Still typing the code ("+9", "+97"), or a code we don't list: keep it in the box as is.
  if (!code || digits.length <= code.length) return { country: OTHER, local: `+${intl}` };
  return splitPhone(`+${intl}`, current);
}

/** Time zone → country, for the picker's starting choice. */
const ZONES: Record<string, string> = {
  "Asia/Kuala_Lumpur": "MY",
  "Asia/Kuching": "MY",
  "Asia/Singapore": "SG",
  "Asia/Jakarta": "ID",
  "Asia/Makassar": "ID",
  "Asia/Jayapura": "ID",
  "Asia/Pontianak": "ID",
  "Asia/Brunei": "BN",
  "Asia/Bangkok": "TH",
  "Asia/Manila": "PH",
  "Asia/Ho_Chi_Minh": "VN",
  "Asia/Saigon": "VN",
  "Asia/Bahrain": "BH",
  "Asia/Riyadh": "SA",
  "Asia/Dubai": "AE",
  "Asia/Qatar": "QA",
  "Asia/Kuwait": "KW",
  "Asia/Muscat": "OM",
  "Asia/Baghdad": "IQ",
  "Asia/Amman": "JO",
  "Asia/Beirut": "LB",
  "Asia/Aden": "YE",
  "Africa/Cairo": "EG",
  "Asia/Kolkata": "IN",
  "Asia/Calcutta": "IN",
  "Asia/Karachi": "PK",
  "Asia/Dhaka": "BD",
  "Asia/Colombo": "LK",
  "Asia/Kathmandu": "NP",
  "Asia/Shanghai": "CN",
  "Asia/Hong_Kong": "HK",
  "Asia/Taipei": "TW",
  "Asia/Tokyo": "JP",
  "Asia/Seoul": "KR",
  "Australia/Sydney": "AU",
  "Australia/Melbourne": "AU",
  "Australia/Perth": "AU",
  "Australia/Brisbane": "AU",
  "Pacific/Auckland": "NZ",
  "Europe/London": "GB",
  "Europe/Istanbul": "TR",
};

/** The visitor's likely country from their device's time zone; Malaysia if unknown. */
export function guessCountry(): string {
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return ZONES[zone] ?? DEFAULT_COUNTRY;
  } catch {
    return DEFAULT_COUNTRY;
  }
}

/** 🇲🇾 from "MY". */
export function flag(iso: string): string {
  return String.fromCodePoint(...[...iso].map((ch) => 0x1f1e6 + ch.charCodeAt(0) - 65));
}
