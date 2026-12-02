// Quota days follow Asia/Jakarta (WIB, UTC+7, no DST).
export function jakartaDay(d: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(d);
}
