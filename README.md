# nextday-cli

A small CLI that answers one question: given a date and a weekday, when does
that weekday come around next? It started as a practice project for TypeScript
and the Node test runner, so it leans on the standard library and nothing else.

## What it does

- Reads dates as `YYYY-MM-DD` and rejects impossible ones such as `2023-02-29`.
- Accepts weekday names in full or as prefixes (`fri`, `friday`).
- Prints the next match, or several with `--count`.
- Skips the starting date by default; `--include-today` keeps it.
- Handy when a weekly RPC endpoint check needs its next run date.

## Usage

```sh
node --experimental-strip-types src/cli.ts 2024-03-01 --weekday fri
```

```
2024-03-01 (fri) -> friday
2024-03-08
```

Asking for three matches:

```sh
node --experimental-strip-types src/cli.ts 2024-12-30 -w wed -n 3
```

```
2024-12-30 (mon) -> wednesday
2025-01-01
2025-01-08
2025-01-15
```

## Edge cases worth knowing

- The parser is strict: no times, no time zones, no `2024-3-1`.
- Leap years follow the Gregorian rule, so 1900 is not a leap year.
- `--count` is capped at 52 so a typo cannot flood the terminal.
- Weekday lookup is prefix based: `t` is rejected, `tu` means Tuesday.

## Tests

```sh
node --experimental-strip-types --test tests/
```

The suite covers date parsing, leap years, weekday math and the CLI reader.
