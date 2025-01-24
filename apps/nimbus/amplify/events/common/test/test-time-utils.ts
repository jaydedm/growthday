const ONE_DAY_IN_MS = 86400000;

export function plusOneDay(date: Date): number {
  return date.getTime() + ONE_DAY_IN_MS;
}
