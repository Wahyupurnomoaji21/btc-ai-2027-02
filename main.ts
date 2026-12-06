// btc-ai-2027-02 — One Line, 2027: The Bold Bitcoin and AI Call
//
// One program, one job: emit a single bold, checkable prediction about
// Bitcoin and AI in 2027 into entry.txt.
//
// The bet: the miner pivot crosses over. In 2027 the largest Bitcoin
// miner makes more money renting its GPUs to AI labs than it makes mining
// Bitcoin. This is a revenue crossover between two named, public income
// streams — HPC/AI hosting versus block rewards plus fees — so anyone can
// settle it from the miner's 2027 earnings reports. It is not a price
// call ("BTC $250k"), not an agent-holding claim, not a buy-the-miners
// headline: the miner stays a miner, but AI rent becomes its bigger
// business. Plausible on a second reading because miners already own the
// power, the sites and the cooling, and AI labs are short of all three.
//
// The program is deterministic: no network, no randomness, no clock.
// Every run writes byte-identical output.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// The prediction: one sentence, one crossover, no hedge.
const PREDICTION =
  "In 2027 the largest Bitcoin miner earns more renting GPUs to AI labs than it earns mining Bitcoin.";

// Competition gate values.
const LIMITS = { minChars: 1, maxChars: 180 } as const;

// Every rule the competition gate enforces, as a name plus a predicate.
// A failing rule names itself, so a bad line is diagnosable at a glance.
const GATE_CHECKS: ReadonlyArray<readonly [string, (line: string) => boolean]> = [
  ["non-empty", (line) => line.length >= LIMITS.minChars],
  ["under-180-chars", (line) => [...line].length <= LIMITS.maxChars],
  ["no-surrounding-whitespace", (line) => line.trim() === line],
  ["no-double-space", (line) => !/\s{2,}/.test(line)],
  ["single-line", (line) => !/[\r\n]/.test(line)],
  ["ends-with-period", (line) => line.endsWith(".")],
  ["one-sentence", (line) => line.split(".").filter((part) => part.trim() !== "").length === 1],
  ["names-bitcoin", (line) => /bitcoin/i.test(line)],
  ["names-ai", (line) => /\bAI\b/.test(line)],
  ["names-2027", (line) => /2027/.test(line)],
];

function validatePrediction(line: string): void {
  for (const [name, passes] of GATE_CHECKS) {
    if (!passes(line)) throw new Error(`gate failed: ${name}`);
  }
}

function resolveOutputDir(): string {
  const override = process.env.MAKEFUN_OUTPUT_DIR;
  if (override !== undefined && override.trim() !== "") {
    return resolve(override);
  }
  // Local run: a sibling output directory next to this file, resolved
  // from the module URL so the caller's working directory never matters.
  const here = fileURLToPath(new URL(".", import.meta.url));
  return join(here, "output");
}

function main(): void {
  validatePrediction(PREDICTION);
  const dir = resolveOutputDir();
  mkdirSync(dir, { recursive: true });
  const target = join(dir, "entry.txt");
  writeFileSync(target, PREDICTION, "utf8");
  const roundTrip = readFileSync(target, "utf8");
  if (roundTrip !== PREDICTION) {
    throw new Error("gate failed: read-back mismatch after writing entry.txt");
  }
  const words = PREDICTION.split(" ").length;
  console.log(`prediction: ${words} words, ${[...PREDICTION].length} chars`);
  console.log(`wrote: ${target}`);
  console.log(PREDICTION);
}

main();
