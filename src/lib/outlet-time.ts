// The store's own clock (EATINSTA_M2A_INSIGHTS_PLAN M2a-R21, M2a-R22).
//
// Every figure on an Insights page is for a BUSINESS DATE the server worked out
// on the store's clock: the outlet's UTC offset, less the business-day cutoff.
// The one time Insights shows a time rather than a date — "data up to …" in the
// page subtitle — has to be read on that same clock, or it names a moment the
// store never had (the websites' security review, finding 4).
//
// The offsets are a FIXED TABLE, copied from pos-backend's
// src/modules/insights/offsets.ts, which copied the phone's: a timezone outside
// the table is read as Asia/Kolkata and a cutoff outside 0–1439 as 300 (05:00),
// exactly as the phone and the server read them. A timezone library here would
// disagree with both the moment a store sat anywhere else.

const OUTLET_UTC_OFFSET_MINUTES: Readonly<Record<string, number>> = { 'Asia/Kolkata': 330 };
const DEFAULT_TIMEZONE = 'Asia/Kolkata';
const DEFAULT_CUTOFF_MIN = 300;

/** What `GET /v1/insights/restaurants` says about a store's clock. */
export interface StoreClock {
  timezone: string;
  cutoffMin: number;
}

/** The timezone the phone and the server would read `timezone` as. */
const knownTimezone = (timezone: unknown): string =>
  typeof timezone === 'string' && Object.hasOwn(OUTLET_UTC_OFFSET_MINUTES, timezone) ? timezone : DEFAULT_TIMEZONE;

/** The cutoff they would use for `cutoffMin`. */
const knownCutoff = (cutoffMin: unknown): number =>
  typeof cutoffMin === 'number' && Number.isInteger(cutoffMin) && cutoffMin >= 0 && cutoffMin <= 1439 ? cutoffMin : DEFAULT_CUTOFF_MIN;

/** Minutes east of UTC. */
const offsetOf = (timezone: string): number => OUTLET_UTC_OFFSET_MINUTES[knownTimezone(timezone)]!;

/**
 * The store's wall clock at `ms`, as a Date whose UTC parts are the store's
 * local ones — so `getUTCHours()` is the hour on the wall there, whatever zone
 * the browser is in. Never read it with the local getters.
 */
export const wallClockAt = (ms: number, clock: StoreClock | null | undefined): Date =>
  new Date(ms + offsetOf(clock?.timezone ?? DEFAULT_TIMEZONE) * 60_000);

/** yyyymmdd of the business day holding `ms`, as the server computes it. */
export function businessDateAt(ms: number, clock: StoreClock | null | undefined): number {
  const shifted = new Date(ms + (offsetOf(clock?.timezone ?? DEFAULT_TIMEZONE) - knownCutoff(clock?.cutoffMin)) * 60_000);
  return shifted.getUTCFullYear() * 10000 + (shifted.getUTCMonth() + 1) * 100 + shifted.getUTCDate();
}
