/** Format an amount held in cents (integer) as "KES 1,340.00"; negatives as "−KES 185.00" (U+2212).
 *  Amounts are integers in cents everywhere so money never passes through floating point. */
export function formatMoney(cents: number, currency = "KES"): string {
  if (!Number.isInteger(cents)) throw new TypeError(`formatMoney expects integer cents, got ${cents}`);
  const abs = Math.abs(cents);
  const whole = Math.floor(abs / 100).toLocaleString("en-KE");
  const frac = String(abs % 100).padStart(2, "0");
  return `${cents < 0 ? "\u2212" : ""}${currency} ${whole}.${frac}`;
}
