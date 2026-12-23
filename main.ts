// JSONL object filter for make.fun (Node 22).
//
// The grader starts this program with no argument: the input is the only
// file in /input, named <id>.in, and the answer goes to /output/<id>.out.
// A line ends at LF (0x0A) and nowhere else, so a CR before an LF is part
// of its line and is written back with it. Each line that parses as one
// JSON value whose top level is an object is written byte for byte as it
// was read, followed by one LF; every other line is dropped. When no
// line passes (including a 0-byte input) the answer is an empty file,
// and it is still written.

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

function isObjectLine(line: Buffer): boolean {
  // Fast path: skip JSON white space (space, tab, CR; LF ends the line,
  // so it never occurs inside one). An object's first mark is "{", so a
  // line whose first other byte is anything else cannot pass, and a
  // blank line has no such byte at all. Only candidate lines are parsed,
  // and JSON.parse then decides the whole line by the RFC 8259 grammar.
  let i = 0;
  while (i < line.length && (line[i] === 0x20 || line[i] === 0x09 || line[i] === 0x0d)) {
    i++;
  }
  if (i >= line.length || line[i] !== 0x7b) {
    return false;
  }

  let value: unknown;
  try {
    value = JSON.parse(line.toString("utf8"));
  } catch {
    return false;
  }
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function main(): void {
  const name = readdirSync("/input").find((entry) => entry.endsWith(".in"));
  if (name === undefined) {
    return;
  }
  const data = readFileSync(join("/input", name));
  const kept: Buffer[] = [];
  const newline = Buffer.from([0x0a]);

  let start = 0;
  while (start < data.length) {
    const lf = data.indexOf(0x0a, start);
    const end = lf === -1 ? data.length : lf;
    const line = data.subarray(start, end);
    if (isObjectLine(line)) {
      kept.push(line, newline);
    }
    if (lf === -1) {
      break;
    }
    start = lf + 1;
  }

  mkdirSync("/output", { recursive: true });
  writeFileSync(join("/output", name.slice(0, -3) + ".out"), Buffer.concat(kept));
}

main();
