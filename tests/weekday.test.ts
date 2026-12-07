import test from "node:test";
import assert from "node:assert/strict";

import {
  addDays,
  formatISODate,
  fromEpochDay,
  isLeapYear,
  nextWeekdayAfter,
  parseISODate,
  parseWeekday,
  toEpochDay,
  weekdayOf,
} from "../src/weekday.ts";

test("parses strict ISO dates", () => {
  assert.deepEqual(parseISODate("2024-03-01"), { year: 2024, month: 3, day: 1 });
  assert.equal(parseISODate("2024-3-1"), null);
  assert.equal(parseISODate("2023-02-29"), null);
  assert.equal(parseISODate("not a date"), null);
});

test("keeps leap years gregorian", () => {
  assert.equal(isLeapYear(2024), true);
  assert.equal(isLeapYear(1900), false);
  assert.equal(isLeapYear(2000), true);
  assert.deepEqual(parseISODate("2024-02-29"), { year: 2024, month: 2, day: 29 });
});

test("matches weekday prefixes", () => {
  assert.equal(parseWeekday("fri"), "friday");
  assert.equal(parseWeekday("THURS"), "thursday");
  assert.equal(parseWeekday("t"), null);
  assert.equal(parseWeekday("funday"), null);
});

test("maps known dates to weekdays", () => {
  assert.equal(weekdayOf({ year: 1970, month: 1, day: 1 }), "thursday");
  assert.equal(weekdayOf({ year: 2024, month: 3, day: 1 }), "friday");
});

test("round trips epoch days", () => {
  const date = { year: 2024, month: 12, day: 31 };
  assert.deepEqual(fromEpochDay(toEpochDay(date)), date);
  assert.equal(formatISODate(addDays(date, 1)), "2025-01-01");
});

test("finds the next weekday", () => {
  const start = parseISODate("2024-03-01")!;
  assert.equal(formatISODate(nextWeekdayAfter(start, "friday")), "2024-03-08");
  assert.equal(formatISODate(nextWeekdayAfter(start, "friday", true)), "2024-03-01");
  assert.equal(formatISODate(nextWeekdayAfter(start, "saturday")), "2024-03-02");
  assert.equal(formatISODate(nextWeekdayAfter(start, "thursday")), "2024-03-07");
});
