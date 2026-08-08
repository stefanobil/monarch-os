import { mondayOf, shiftISO } from "./habits";
import { todayISO } from "./util";

/**
 * Pure calendar helpers for the month view. Weeks are Monday-first and the
 * grid is padded with the trailing/leading days of adjacent months so every
 * row has 7 cells.
 */

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function monthLabel(year: number, month0: number): string {
  return `${MONTHS[month0]} ${year}`;
}

/** ISO date for the first day of a month. month0 is 0-based (0 = January). */
export function firstOfMonth(year: number, month0: number): string {
  const mm = String(month0 + 1).padStart(2, "0");
  return `${year}-${mm}-01`;
}

/** Last day-of-month ISO date. */
export function lastOfMonth(year: number, month0: number): string {
  // Day 0 of next month = last day of this month.
  const d = new Date(year, month0 + 1, 0);
  return todayISO(d);
}

/** Weeks (Mon-first) of ISO dates covering the given month. */
export function monthGrid(year: number, month0: number): string[][] {
  const start = mondayOf(firstOfMonth(year, month0));
  const endMonday = mondayOf(lastOfMonth(year, month0));
  const end = shiftISO(endMonday, 6); // Sunday of the last week
  const weeks: string[][] = [];
  let cursor = start;
  while (cursor <= end) {
    const week: string[] = [];
    for (let i = 0; i < 7; i++) {
      week.push(cursor);
      cursor = shiftISO(cursor, 1);
    }
    weeks.push(week);
  }
  return weeks;
}

/** Whether an ISO date falls in the given month. */
export function inMonth(iso: string, year: number, month0: number): boolean {
  const mm = String(month0 + 1).padStart(2, "0");
  return iso.startsWith(`${year}-${mm}-`);
}

/** Step a (year, month0) pair by ±1 month, rolling the year over. */
export function stepMonth(
  year: number,
  month0: number,
  delta: number,
): { year: number; month0: number } {
  const total = year * 12 + month0 + delta;
  return { year: Math.floor(total / 12), month0: ((total % 12) + 12) % 12 };
}

export const WEEKDAY_HEADERS = ["M", "T", "W", "T", "F", "S", "S"];
