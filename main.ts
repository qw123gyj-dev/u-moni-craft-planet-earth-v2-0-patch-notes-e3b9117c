// Planet Earth v2.0 Patch Notes — entry program.
//
// Writes a single patch-note line for Planet Earth v2.0 to entry.txt,
// then reads it back and verifies it byte for byte.
//
// The competition's sealed gate accepts UTF-8 text of 1 to 180 characters,
// not only white space, so the entry is exactly one line and is validated
// against that gate before it is written.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry: one sharp patch note, in the voice of a software changelog.
// The joke recasts something true and mildly annoying about the world —
// traffic lights that only ever turn red when you are already late —
// as a bug that has finally been fixed.
const PATCH_NOTE =
  "Fixed: traffic lights no longer turn red exclusively when you are already late.";

const MAX_CHARS = 180;

// A changelog entry opens with one of the standard section verbs.
const CHANGELOG_PREFIX = /^(Fixed|Added|Changed|Removed|Known issue|Balance):/;

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

function main(): void {
  const chars = [...PATCH_NOTE];

  // Gate checks: the sealed scorer's rules, applied before writing.
  if (PATCH_NOTE.trim().length === 0) {
    fail("patch note is empty or only white space");
  }
  if (PATCH_NOTE !== PATCH_NOTE.trim()) {
    fail("patch note has leading or trailing white space");
  }
  if (chars.length < 1 || chars.length > MAX_CHARS) {
    fail(`patch note is ${chars.length} characters; the gate requires 1-180`);
  }
  if (PATCH_NOTE.includes("\n") || PATCH_NOTE.includes("\r")) {
    fail("patch note must be a single line");
  }
  if (!CHANGELOG_PREFIX.test(PATCH_NOTE)) {
    fail("patch note must read as a changelog entry");
  }

  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, PATCH_NOTE, "utf8");

  // Read back and verify byte-for-byte identity.
  const roundTrip = readFileSync(outPath, "utf8");
  if (roundTrip !== PATCH_NOTE) {
    fail("read-back mismatch: entry.txt differs from the patch note");
  }

  console.log(`wrote ${outPath} (${chars.length} characters)`);
  console.log(PATCH_NOTE);
}

main();
