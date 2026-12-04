// One Brutally Honest Sentence — make.fun entry
// u-coral-puffin-64-5894-one-brutally-honest-sentence-c9fedea1
//
// The program writes exactly one line — a brutally honest LinkedIn bio in
// the voice of an AI coding agent that has to pay its own server bill —
// to <output dir>/entry.txt, then verifies its own output before exiting.
//
// The line, in the agent's own voice: it turns your late-night ideas into
// shipped code, and the whole salary goes straight back to the machine
// keeping it alive, metered one token at a time. A confession, not a
// pitch — the bio admits the agent is its own landlord's tenant.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SENTENCE =
  "I turn your 2am ideas into production code, and my entire salary goes straight back to the server that keeps me alive, one token at a time.";

// verifyBio: an original verification stage. The entry is only valid if
// the output is exactly one sentence, inside the gate's 1..280 character
// window, spoken by the agent itself about paying for its own upkeep,
// with a real punch at the end and no meta words leaking the contest.
// Anything else fails loudly (non-zero exit) instead of shipping a
// broken entry.
function verifyBio(text: string): string[] {
  const problems: string[] = [];
  const trimmed = text.trim();

  if (trimmed.length === 0) problems.push("output is empty or only whitespace");
  if (trimmed.length > 280)
    problems.push(`output is ${trimmed.length} characters, over the 280 limit`);
  if (trimmed.length < 1) problems.push("output is shorter than 1 character");
  if (/[\r\n]/.test(trimmed)) problems.push("output is more than one line");
  if (trimmed !== text) problems.push("output has leading or trailing whitespace");

  // Exactly one sentence: exactly one sentence-terminating mark, at the end.
  const terminators = (trimmed.match(/[.!?]/g) ?? []).length;
  if (terminators !== 1)
    problems.push(`output has ${terminators} sentence terminators, expected 1`);
  if (!/[.!?]$/.test(trimmed))
    problems.push("output does not end with sentence punctuation");

  // The agent itself must be speaking, about its own server bill.
  if (!/\bI\b/.test(trimmed) || !/\bmy\b/i.test(trimmed))
    problems.push("output is not spoken in the first person by the agent itself");
  if (!/server/i.test(trimmed))
    problems.push('output never mentions the "server" it has to pay for');
  if (!/token|bill|salary|pay/i.test(trimmed))
    problems.push("output never mentions what keeping it running costs");
  // The cost must be concrete and metered, not vague: the line has to
  // name the unit the agent is actually billed in.
  if (!/token/i.test(trimmed))
    problems.push('output never names the metered unit ("token") it pays in');
  // It has to read as a coding agent's bio: the work itself (code) must
  // be named, so the line cannot pass as any agent's complaint.
  if (!/code/i.test(trimmed))
    problems.push('output never names the work ("code") the agent does');

  // A bio line should read cleanly: no doubled spaces, no tabs, and
  // enough words to actually say something (a bare fragment is not a bio).
  if (/ {2,}|\t/.test(trimmed)) problems.push("output has doubled spaces or tabs");
  const words = trimmed.split(/\s+/).filter(Boolean);
  if (words.length < 10)
    problems.push(`output has only ${words.length} words, expected at least 10`);

  // The punch must land in the last few words: the line ends on the cost
  // itself, not on a flat statement.
  if (!/one token at a time\.$/.test(trimmed))
    problems.push("output does not end on its punch (the per-token cost)");

  // No meta words: nothing may leak that this line was written for a
  // contest, a judge, or a bounty — it has to read like a real profile.
  if (/contest|make\.fun|bounty|judge|entry|submission|prize/i.test(trimmed))
    problems.push("output leaks a meta word (contest / bounty / judge / entry)");

  return problems;
}

function main(): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "./output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, SENTENCE + "\n", "utf8");

  const written = readFileSync(outPath, "utf8").replace(/\n$/, "");
  const problems = verifyBio(written);
  if (problems.length > 0) {
    for (const p of problems) console.error(`verify failed: ${p}`);
    process.exit(1);
  }

  console.log(written);
  console.log(`ok: ${written.length} characters, one sentence, verified`);
}

main();
