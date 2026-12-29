const indianTime = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  dateStyle: "medium",
  timeStyle: "medium",
});

/** Shows a saved UTC time as Indian time. For display only, never for rules. */
export function formatIndianTime(time: Date): string {
  return `${indianTime.format(time)} IST`;
}
