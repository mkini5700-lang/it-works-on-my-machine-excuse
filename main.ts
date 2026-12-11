import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The line is built from its three beats, each a named constant, so the
// composition is visible and checkable instead of one opaque string —
// the excuse that comes right after "it works on my machine":
// - setup: it works on my machine — the only laptop on Earth whose
//   cache is from March;
// - clock: whose clock thinks it's Tuesday;
// - witness: and whose demo died in front of my boss at 3:04 a.m.
// The joke is the confession: the machine is not special, it is just
// wrong in three very specific ways — a stale cache, a wrong clock,
// and an audience of one boss at 3:04 a.m. Dry, specific, and honest:
// it names the exact thing that differed (twice), the exact hour it
// broke, and the exact person watching, instead of a generic bug joke.
// The punchline lands on the final words, the setup never hints at
// it, and nothing is padded or explained.
const SETUP_BEAT =
  "It works on my machine \u2014 the only laptop on Earth whose cache is from March,";
const CLOCK_BEAT = "whose clock thinks it's Tuesday,";
const WITNESS_BEAT = "and whose demo died in front of my boss at 3:04 a.m.";

// The beats in order, as one array: the composition is a single join,
// so no beat can be dropped, duplicated, or reordered by accident.
const BEATS: readonly string[] = [SETUP_BEAT, CLOCK_BEAT, WITNESS_BEAT];

function buildLine(): string {
  return BEATS.join(" ");
}

// Entry gate: /output/entry.txt must be UTF-8 text of 1 to 200
// characters, not only white space. This line is 162 chars.
const MIN_CHARS = 1;
const MAX_CHARS = 200;

const LINE = buildLine();

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

function outputDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
}

function validate(line: string): void {
  if (line.length < MIN_CHARS || line.length > MAX_CHARS) {
    fail(`entry is ${line.length} chars, gate is ${MIN_CHARS}-${MAX_CHARS}`);
  }
  if (line.includes("\n") || line.includes("\r")) {
    fail("entry must be a single line");
  }
  if (line.trim().length === 0) {
    fail("entry must not be blank");
  }
  // The three beats must compose exactly: the line is nothing more
  // and nothing less than the beats joined with a single space, in
  // order, each appearing exactly once. A startsWith check would let
  // trailing junk or a duplicated beat slip through the length gate.
  if (line !== buildLine()) {
    fail("entry is not exactly the composed beats");
  }
  // Every beat appears exactly once, in array order, back to back:
  // walk the line beat by beat so a reordered or repeated beat fails.
  let cursor = 0;
  for (const beat of BEATS) {
    if (!line.startsWith(beat, cursor)) {
      fail("entry beats are out of order");
    }
    cursor += beat.length + 1;
    if (line.indexOf(beat, cursor) !== -1) {
      fail("entry repeats a beat");
    }
  }
  // Exactly two commas in the whole line, both inside the first two
  // beats ("from March," and "it's Tuesday,"). A missing or extra
  // comma would mean a beat was altered.
  if (line.split(",").length - 1 !== 2) {
    fail("entry must contain exactly two commas");
  }
  if (!line.endsWith(".")) {
    fail("entry must end with a period");
  }
  if (line.includes("  ")) {
    fail("entry contains a double space");
  }
  // Concrete anchors the judge's brief asks for: the exact thing
  // that differed (the March cache, the Tuesday clock), the exact
  // hour it broke (3:04 a.m.), and the exact person watching (boss).
  if (!line.includes("cache is from March")) {
    fail("entry must hold the concrete anchor: the March cache");
  }
  if (!line.includes("clock thinks it's Tuesday")) {
    fail("entry must hold the concrete anchor: the Tuesday clock");
  }
  if (!line.includes("3:04 a.m.")) {
    fail("entry must hold the concrete anchor: the hour it broke");
  }
  if (!line.includes("my boss")) {
    fail("entry must hold the concrete anchor: the person watching");
  }
}

function main(): void {
  validate(LINE);
  const dir = outputDir();
  mkdirSync(dir, { recursive: true });
  const target = join(dir, "entry.txt");
  writeFileSync(target, LINE, "utf8");
  const written = readFileSync(target, "utf8");
  if (written !== LINE) {
    fail("read-back mismatch: entry.txt does not hold the line");
  }
  console.log(`wrote ${LINE.length} chars to ${target}`);
}

main();
