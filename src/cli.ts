#!/usr/bin/env node
import {
  addDays,
  formatISODate,
  nextWeekdayAfter,
  parseISODate,
  parseWeekday,
  shortName,
  weekdayOf,
} from "./weekday.ts";

export interface CliOptions {
  date: string | null;
  weekday: string | null;
  count: number;
  includeToday: boolean;
  json: boolean;
  help: boolean;
}

export interface LookupResult {
  start: string;
  weekday: string;
  matches: string[];
}

export const USAGE = [
  "Usage: nextday <YYYY-MM-DD> --weekday <day> [options]",
  "",
  "Options:",
  "  -w, --weekday <day>   target weekday, full name or prefix (fri, friday)",
  "  -n, --count <n>       number of upcoming dates to print (1-52, default 1)",
  "      --include-today   allow the given date itself to match",
  "      --json            print the result as JSON",
  "  -h, --help            show this message",
].join("\n");

export function parseArgs(argv: string[]): CliOptions {
  const options: CliOptions = {
    date: null,
    weekday: null,
    count: 1,
    includeToday: false,
    json: false,
    help: false,
  };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "-h" || arg === "--help") {
      options.help = true;
    } else if (arg === "--include-today") {
      options.includeToday = true;
    } else if (arg === "--json") {
      options.json = true;
    } else if (arg === "-w" || arg === "--weekday") {
      options.weekday = argv[index + 1] ?? null;
      index += 1;
    } else if (arg === "-n" || arg === "--count") {
      options.count = Number(argv[index + 1] ?? "1");
      index += 1;
    } else if (!arg.startsWith("-") && options.date === null) {
      options.date = arg;
    } else {
      throw new Error(`unknown argument: ${arg}`);
    }
  }
  return options;
}

export function lookup(
  dateText: string,
  weekdayText: string,
  count: number,
  includeToday: boolean,
): LookupResult {
  const start = parseISODate(dateText);
  if (start === null) {
    throw new Error(`invalid date: ${dateText} (expected YYYY-MM-DD)`);
  }
  const target = parseWeekday(weekdayText);
  if (target === null) {
    throw new Error(`invalid weekday: ${weekdayText} (try mon, tue, ...)`);
  }
  if (!Number.isInteger(count) || count < 1 || count > 52) {
    throw new Error("count must be an integer between 1 and 52");
  }
  const matches: string[] = [];
  let cursor = nextWeekdayAfter(start, target, includeToday);
  for (let step = 0; step < count; step += 1) {
    matches.push(formatISODate(cursor));
    cursor = addDays(cursor, 7);
  }
  return { start: formatISODate(start), weekday: target, matches };
}

export function run(argv: string[]): number {
  let options: CliOptions;
  try {
    options = parseArgs(argv);
  } catch (error) {
    console.error((error as Error).message);
    return 2;
  }
  if (options.help) {
    console.log(USAGE);
    return 0;
  }
  if (options.date === null || options.weekday === null) {
    console.error(USAGE);
    return 2;
  }
  try {
    const result = lookup(options.date, options.weekday, options.count, options.includeToday);
    if (options.json) {
      console.log(JSON.stringify(result, null, 2));
      return 0;
    }
    const startDate = parseISODate(result.start);
    const startLabel = startDate === null ? "?" : shortName(weekdayOf(startDate));
    console.log(`${result.start} (${startLabel}) -> ${result.weekday}`);
    for (const match of result.matches) {
      console.log(match);
    }
    return 0;
  } catch (error) {
    console.error((error as Error).message);
    return 1;
  }
}

const entry = process.argv[1] ?? "";
if (entry.endsWith("cli.ts") || entry.endsWith("nextday")) {
  process.exitCode = run(process.argv.slice(2));
}
