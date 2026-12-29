// Date helpers. Dates are "YYYY-MM-DD" strings, and all maths is done in UTC
// so that the computer's timezone (e.g. IST) can never shift a date.

function parseDate(date: string): Date {
  const parsed = new Date(`${date}T00:00:00Z`);
  // Converting back catches bad formats and impossible dates like 2027-02-30.
  if (Number.isNaN(parsed.getTime()) || formatDate(parsed) !== date) {
    throw new Error(`Invalid date: "${date}". Expected YYYY-MM-DD.`);
  }
  return parsed;
}

/** Throws if the text is not a real YYYY-MM-DD date. */
export function assertDate(date: string): void {
  parseDate(date);
}

function formatDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function isWorkingDay(date: Date): boolean {
  const day = date.getUTCDay(); // 0 = Sunday, 6 = Saturday
  return day !== 0 && day !== 6;
}

/** Day 1 is the first working day AFTER the start date. */
export function addWorkingDays(start: string, days: number): string {
  if (!Number.isInteger(days) || days < 0) {
    throw new Error("days must be a whole number, 0 or more.");
  }
  const date = parseDate(start);
  let remaining = days;
  while (remaining > 0) {
    date.setUTCDate(date.getUTCDate() + 1);
    if (isWorkingDay(date)) remaining--;
  }
  return formatDate(date);
}
