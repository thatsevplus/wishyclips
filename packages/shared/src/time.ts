/** Offset (ms) between `timeZone` wall-clock time and UTC at `date`. */
function tzOffsetMs(date: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(date);
  const m = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  const asUtc = Date.UTC(+m.year!, +m.month! - 1, +m.day!, +m.hour!, +m.minute!, +m.second!);
  return asUtc - date.getTime();
}

export function isValidTimeZone(timeZone: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone });
    return true;
  } catch {
    return false;
  }
}

/** The year we're celebrating next (in December → next year). */
export function upcomingNewYear(now = new Date()): number {
  return now.getUTCMonth() === 11 ? now.getUTCFullYear() + 1 : now.getUTCFullYear();
}

/** UTC instant of Jan 1, 00:00:00 of `year` in `timeZone`. */
export function newYearMidnight(timeZone: string, year = upcomingNewYear()): Date {
  const guess = Date.UTC(year, 0, 1);
  let utc = guess - tzOffsetMs(new Date(guess), timeZone);
  // Second pass handles offset changes between guess and result.
  utc = guess - tzOffsetMs(new Date(utc), timeZone);
  return new Date(utc);
}
