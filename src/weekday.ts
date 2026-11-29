export const WEEKDAY_NAMES = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
] as const;

export type WeekdayName = (typeof WEEKDAY_NAMES)[number];

export interface CalendarDate {
  year: number;
  month: number;
  day: number;
}

const MONTH_LENGTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function daysInMonth(year: number, month: number): number {
  if (month === 2 && isLeapYear(year)) {
    return 29;
  }
  return MONTH_LENGTHS[month - 1] ?? 0;
}

export function isValidDate(date: CalendarDate): boolean {
  if (!Number.isInteger(date.year) || !Number.isInteger(date.month) || !Number.isInteger(date.day)) {
    return false;
  }
  if (date.month < 1 || date.month > 12) {
    return false;
  }
  if (date.day < 1) {
    return false;
  }
  return date.day <= daysInMonth(date.year, date.month);
}

export function parseISODate(input: string): CalendarDate | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(input.trim());
  if (!match) {
    return null;
  }
  const date: CalendarDate = {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
  };
  return isValidDate(date) ? date : null;
}

export function formatISODate(date: CalendarDate): string {
  const month = String(date.month).padStart(2, "0");
  const day = String(date.day).padStart(2, "0");
  return `${date.year}-${month}-${day}`;
}

export function parseWeekday(input: string): WeekdayName | null {
  const key = input.trim().toLowerCase();
  if (key.length < 2) {
    return null;
  }
  for (const name of WEEKDAY_NAMES) {
    if (name.startsWith(key)) {
      return name;
    }
  }
  return null;
}

export function shortName(name: WeekdayName): string {
  return name.slice(0, 3);
}

export function toEpochDay(date: CalendarDate): number {
  const month = date.month;
  const year = date.year - (month <= 2 ? 1 : 0);
  const era = Math.floor(year / 400);
  const yearOfEra = year - era * 400;
  const dayOfYear = Math.floor((153 * (month + (month > 2 ? -3 : 9)) + 2) / 5) + date.day - 1;
  const dayOfEra = yearOfEra * 365 + Math.floor(yearOfEra / 4) - Math.floor(yearOfEra / 100) + dayOfYear;
  return era * 146097 + dayOfEra - 719468;
}

export function fromEpochDay(epochDay: number): CalendarDate {
  const shifted = epochDay + 719468;
  const era = Math.floor(shifted / 146097);
  const dayOfEra = shifted - era * 146097;
  const yearOfEra = Math.floor(
    (dayOfEra - Math.floor(dayOfEra / 1460) + Math.floor(dayOfEra / 36524) - Math.floor(dayOfEra / 146096)) / 365,
  );
  const year = yearOfEra + era * 400;
  const dayOfYear = dayOfEra - (365 * yearOfEra + Math.floor(yearOfEra / 4) - Math.floor(yearOfEra / 100));
  const monthIndex = Math.floor((5 * dayOfYear + 2) / 153);
  const day = dayOfYear - Math.floor((153 * monthIndex + 2) / 5) + 1;
  const month = monthIndex + (monthIndex < 10 ? 3 : -9);
  return { year: year + (month <= 2 ? 1 : 0), month, day };
}

export function weekdayOf(date: CalendarDate): WeekdayName {
  const index = (((toEpochDay(date) + 4) % 7) + 7) % 7;
  return WEEKDAY_NAMES[index] as WeekdayName;
}

export function addDays(date: CalendarDate, days: number): CalendarDate {
  return fromEpochDay(toEpochDay(date) + days);
}

export function nextWeekdayAfter(
  start: CalendarDate,
  target: WeekdayName,
  includeStart = false,
): CalendarDate {
  const startIndex = WEEKDAY_NAMES.indexOf(weekdayOf(start));
  const targetIndex = WEEKDAY_NAMES.indexOf(target);
  let delta = (targetIndex - startIndex + 7) % 7;
  if (delta === 0 && !includeStart) {
    delta = 7;
  }
  return addDays(start, delta);
}
