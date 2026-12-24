/**
 * Lightweight, temporary 2026/27 holiday presentation.
 * This is a UTC-bound display flag, not a promotion/discount rule.
 * Admin-managed promotional banners continue independently.
 */
export function isHolidaySeason(now: Date = new Date()): boolean {
  const timestamp = now.getTime();
  return Number.isFinite(timestamp)
    && timestamp >= Date.parse("2026-12-20T00:00:00Z")
    && timestamp < Date.parse("2027-01-08T00:00:00Z");
}
