// SPDX-License-Identifier: MIT
import { mkdir, writeFile, readFile } from "node:fs/promises";
import { dirname, join } from "node:path";

const LINE =
  "3 a.m., door open: I saw you eat Dad's last cold pork chop, whisper 'protein emergency,' and plan to blame the cat at breakfast — the cat doesn't use forks.";

function validate(line: string): void {
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("Entry must be a single line.");
  }
  if (line.length === 0) throw new Error("Entry must not be empty.");
  if (line.length > 160) {
    throw new Error(`Entry is ${line.length} characters; limit is 160.`);
  }
}

async function writeEntry(): Promise<string> {
  const candidates = ["/output/entry.txt", join(process.cwd(), "output", "entry.txt")];
  let lastError: unknown;
  for (const target of candidates) {
    try {
      await mkdir(dirname(target), { recursive: true });
      await writeFile(target, LINE + "\n", "utf8");
      const readBack = (await readFile(target, "utf8")).trim();
      if (readBack !== LINE) throw new Error(`Read-back mismatch at ${target}`);
      return target;
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError instanceof Error ? lastError : new Error("Could not write entry.");
}

validate(LINE);
console.log(LINE);
console.log(`(${LINE.length}/160 characters)`);
const writtenTo = await writeEntry();
console.log(`Wrote ${writtenTo}`);
