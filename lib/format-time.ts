const indianTime = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  dateStyle: "medium",
  timeStyle: "medium",
});

/** Shows a saved UTC time as Indian time. For display only, never for rules. */
export function formatIndianTime(time: Date): string {
  return `${indianTime.format(time)} IST`;
}

const longDate = new Intl.DateTimeFormat("en-IN", {
  timeZone: "UTC", // The date has no time, so UTC stops it shifting by a day.
  dateStyle: "long",
});

/** Turns "2027-01-11" into "11 January 2027". For display only. */
export function formatLongDate(date: string): string {
  return longDate.format(new Date(`${date}T00:00:00Z`));
}
