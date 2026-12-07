const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

const LONG_MONTHS = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

function monthIndex(month: string): number {
  return Number(month.split("-")[1]) - 1;
}

/** Formats a weight in kilograms with an Indonesian decimal comma and dot thousands. */
export function formatKg(value: number): string {
  const fixed = value.toFixed(1);
  const negative = fixed.startsWith("-");
  const [whole, fraction] = (negative ? fixed.slice(1) : fixed).split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${negative ? "-" : ""}${grouped},${fraction} kg`;
}

/** Formats an ISO `YYYY-MM-DD` date as e.g. `7 Des 2026`. */
export function formatDate(iso: string): string {
  const [year, month, day] = iso.split("-");
  return `${Number(day)} ${SHORT_MONTHS[monthIndex(`${year}-${month}`)]} ${year}`;
}

/** Formats an ISO `YYYY-MM` month as its short Indonesian name, e.g. `Des`. */
export function formatMonth(month: string): string {
  return SHORT_MONTHS[monthIndex(month)];
}

/** Formats an ISO `YYYY-MM` month as e.g. `Desember 2026`. */
export function formatMonthLong(month: string): string {
  return `${LONG_MONTHS[monthIndex(month)]} ${month.split("-")[0]}`;
}
