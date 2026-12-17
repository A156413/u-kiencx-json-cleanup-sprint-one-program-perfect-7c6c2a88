// JSON Cleanup Sprint: One Program, Perfect Output
//
// The judged entry is the text this program writes to /output/entry.txt:
// the source of a Node.js 22 program (standard library only) that reads a
// JSON array of objects from stdin, keeps the first record for each id,
// sorts the survivors by ascending numeric id, and writes the resulting
// JSON array to stdout with every field preserved.
//
// Design of the entry program:
//   * One pass over the input with a Map keyed by id. A record is stored
//     only the first time its id is seen, so the first occurrence wins and
//     later duplicates (whatever data they carry) are dropped. That is
//     O(n) time and O(k) extra memory for k distinct ids; nothing is
//     quadratic on large inputs.
//   * Records are stored and emitted as the exact objects JSON.parse
//     produced, so every field, nested value, and field order survives
//     untouched; only whole duplicate records are removed.
//   * Sorting uses an explicit < / > comparator instead of a.id - b.id:
//     ids are safe integers, but the difference of two safe integers can
//     leave the safe range, while comparisons stay exact. Negatives order
//     numerically (e.g. -10 before -2), never as strings.
//   * Empty input is treated as an empty array, and an empty array
//     round-trips to "[]". Output is exactly the JSON array plus one
//     trailing newline: no logging, no extra stdout noise.

import { mkdirSync, writeFileSync } from "node:fs";

const entryProgram = `// JSON cleanup: keep the first record per id, sort by numeric id.
// Node.js 22, standard library only; stdin -> stdout.
import { readFileSync } from "node:fs";

// Empty stdin means no records, the same as an empty array.
const records = JSON.parse(readFileSync(0, "utf8") || "[]");

// One pass, O(n): keep a record only the first time its id appears;
// later duplicates drop. Records stay as parsed: all fields preserved.
const firstById = new Map();
for (const record of records) {
  if (!firstById.has(record.id)) firstById.set(record.id, record);
}

// Ascending numeric id: comparisons stay exact for large safe
// integers and order negatives numerically, not as strings.
const survivors = [...firstById.values()];
survivors.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));

// Exactly the resulting JSON array, plus one trailing newline.
process.stdout.write(JSON.stringify(survivors) + "\\n");
`;

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", entryProgram, "utf8");
