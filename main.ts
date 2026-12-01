// One-line tech roast writer v2 for "One-Line Tech Roast" (make.fun).
// Writes one roast of under 200 characters to
// $MAKEFUN_OUTPUT_DIR/entry.txt: a pointed, funny jab at technology
// or artificial intelligence — gadgets, apps, software, the cloud,
// autocomplete, or the models themselves.
// Deterministic: no clock, no randomness, no network, no unordered iteration.
// Node 22, zero dependencies, erasable TypeScript only.
//
// The judge compares the lines two at a time and picks the sharpest,
// funniest roast that stays on the subject. The scorer below mirrors
// that brief: each candidate carries its rubric sub-scores
// (on-subject /20, sharpness /20, originality /20, economy /20),
// scored by hand against the brief; the program adds a length bonus
// (+3 at 100 characters or fewer, +1 at 120 or fewer) and picks the
// winner by deterministic argmax: highest score, then shortest, then
// lexicographic.
//
// Deliberately avoided: the v1 line and its whole concept (an AI that
// apologises and then repeats its error), every Wi-Fi joke and every
// password joke, the smart-speaker-ordered-a-lamp line, and "the cloud
// is just someone else's computer". The winner is a new target and a
// new twist: the image model that draws a portrait with seven fingers
// and rebrands the mistake as a creative choice. The extra fingers are
// the setup, "creative interpretation" is the punchline, and it only
// works as a roast of the model itself.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// ---------------------------------------------------------------- candidates
// Every line is a single line of under 200 characters, written for this entry.

interface Rubric {
  onSubject: number; // /20 — roasts technology or AI: gadgets, apps, software, cloud, autocomplete, models
  sharpness: number; // /20 — pointed and funny, punchline lands in the last few words
  originality: number; // /20 — fresh angle, not the recycled Wi-Fi / password jokes
  economy: number; // /20 — tight, every word earns its place
}

interface Scored {
  text: string;
  rubric: Rubric;
}

const CANDIDATES: Scored[] = [
  // The winner. The seven fingers are the setup and "creative
  // interpretation" is the twist: the model does not admit a mistake,
  // it rebrands one. Eighty-three characters, and the punchline turns
  // in the last two words.
  {
    text: "The AI drew my portrait with seven fingers and called it a creative interpretation.",
    rubric: { onSubject: 20, sharpness: 18, originality: 19, economy: 19 },
  },
  // The two-factor code that dies before you can use it: the security
  // feature is the setup, the app that sent it is the punchline. Very
  // tight, but the joke is a timing complaint rather than a twist.
  {
    text: "My two-factor code expired in the time it took me to open the app that sent it.",
    rubric: { onSubject: 19, sharpness: 18, originality: 18, economy: 19 },
  },
  // Autocorrect as the editor that fixes the wrong word: it corrects
  // what was right and keeps what was wrong. A clean inversion, but the
  // punchline is the scenario rather than a turn of phrase.
  {
    text: "Autocorrect fixed a word I spelled right and left the typo I actually made.",
    rubric: { onSubject: 19, sharpness: 18, originality: 18, economy: 19 },
  },
  // The update that asks and then does not wait for the answer: "now or
  // later" is the setup, the restart mid-decision is the punchline.
  // Sharp, but the update joke is a well-worn template even when the
  // wording is fresh.
  {
    text: "The update asked me to restart now or later, then restarted while I was deciding.",
    rubric: { onSubject: 19, sharpness: 18, originality: 18, economy: 19 },
  },
  // The password manager that locks itself out: it forgot the one
  // password it exists to remember, and its rescue plan needs the
  // account it just locked. Strong, but the line is the longest in the
  // top group and the setup takes half the line.
  {
    text: "My password manager forgot my master password and offered to email a reset link to the account I can't open.",
    rubric: { onSubject: 19, sharpness: 19, originality: 19, economy: 18 },
  },
  // The CAPTCHA that a robot would pass faster: proving humanity by
  // being slower than a machine. Neat inversion, but the punchline is
  // an observation rather than a detonation.
  {
    text: "I proved I'm not a robot by selecting every traffic light, and the robot would have finished faster.",
    rubric: { onSubject: 19, sharpness: 19, originality: 19, economy: 18 },
  },
  // The printer that works only in theory: "works perfectly" is the
  // setup, "never actually need to print" is the twist. Tight and true,
  // but the printer joke is a familiar template.
  {
    text: "My printer works perfectly — as long as I never actually need to print anything.",
    rubric: { onSubject: 19, sharpness: 18, originality: 17, economy: 19 },
  },
  // Bluetooth that finds everything except its owner: the headphones
  // pair with the neighbour's TV first. Concrete and funny, but the
  // roast lands on the pairing list rather than on a twist.
  {
    text: "My headphones paired with my neighbour's TV before they paired with my phone.",
    rubric: { onSubject: 19, sharpness: 17, originality: 18, economy: 19 },
  },
  // The model that cites a paper that never existed: the formatting is
  // the setup, the nonexistent paper is the punchline. Strong on
  // subject, but the joke needs the word "hallucinated" to do the work.
  {
    text: "The model hallucinated a citation, formatted it perfectly, and cited a paper that never existed.",
    rubric: { onSubject: 20, sharpness: 17, originality: 17, economy: 18 },
  },
  // Tech support's first question, answered with the happiness analogy:
  // turning it off and on again as the computer's version of "have you
  // tried being happy?" Sharp, but long, and the analogy carries the
  // whole joke.
  {
    text: "Tech support asked if I'd tried turning it off and on again — the computer's version of 'have you tried being happy?'",
    rubric: { onSubject: 19, sharpness: 19, originality: 19, economy: 16 },
  },
  // The CAPTCHA that punishes speed: clicking too fast is proof of
  // being a robot, so humanity means being worse at computers. Funny,
  // but the punchline explains itself in the second clause.
  {
    text: "The CAPTCHA failed me for clicking too fast, so now I have to prove I'm human by being worse at computers.",
    rubric: { onSubject: 19, sharpness: 18, originality: 18, economy: 17 },
  },
  // The phone that dies at 20%: percentages as a suggestion, not a
  // measurement. Tight and true, but the punchline is a shrug rather
  // than a turn.
  {
    text: "My phone died at 20% battery, which is its way of saying percentages are just a suggestion.",
    rubric: { onSubject: 18, sharpness: 17, originality: 17, economy: 18 },
  },
  // The spinning wheel as a polite surrender: ten minutes of loading
  // is the app giving up without saying so. A neat personification,
  // but the joke is the premise rather than a twist.
  {
    text: "The spinning wheel has been loading for ten minutes, which is the app's way of saying it gave up politely.",
    rubric: { onSubject: 18, sharpness: 17, originality: 17, economy: 17 },
  },
  // The cookie banner with 400 partners and one hidden button: consent
  // as a maze. Fresh target, but the joke is the setup's scale rather
  // than a twist of phrase.
  {
    text: "The cookie banner asked me to accept 400 partners, then hid the 'reject all' button behind a maze.",
    rubric: { onSubject: 18, sharpness: 17, originality: 18, economy: 18 },
  },
  // The cloud that charges you to see your own files: safe storage as
  // the setup, the subscription as the punchline. Clean, but "safe in
  // the cloud" is a familiar opening.
  {
    text: "My files are safe in the cloud, which is why I need a subscription to see them.",
    rubric: { onSubject: 18, sharpness: 17, originality: 17, economy: 19 },
  },
];

// ---------------------------------------------------------------- selection
function score(c: Scored): number {
  const r = c.rubric;
  const base = r.onSubject + r.sharpness + r.originality + r.economy;
  const len = c.text.length;
  const bonus = len <= 100 ? 3 : len <= 120 ? 1 : 0;
  return base + bonus;
}

function pickWinner(cands: Scored[]): Scored {
  let best = cands[0];
  for (const c of cands.slice(1)) {
    const s = score(c);
    const bs = score(best);
    if (s > bs) best = c;
    else if (s === bs) {
      if (c.text.length < best.text.length) best = c;
      else if (c.text.length === best.text.length && c.text < best.text) best = c;
    }
  }
  return best;
}

// ---------------------------------------------------------------- main
function main(): void {
  const winner = pickWinner(CANDIDATES);
  // Gate self-check: 1 to 200 characters, not only whitespace, one line.
  if (winner.text.length < 1 || winner.text.length > 200 || winner.text.trim().length === 0) {
    throw new Error(`winner length ${winner.text.length} outside gate 1-200`);
  }
  if (winner.text.includes("\n")) {
    throw new Error("winner is not a single line");
  }
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, winner.text, "utf8");
  // Round-trip verification: read the file back and throw unless it is
  // byte-identical to the text that was written.
  const back = readFileSync(outPath, "utf8");
  if (back !== winner.text) {
    throw new Error("round-trip verification failed: entry.txt differs from winner text");
  }
  console.log(winner.text);
}

main();
