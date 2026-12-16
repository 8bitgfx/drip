// drip_book: the Drip Book. Before any UI, a logo concept, a film or a piece of art, the design names who it follows
// (the Muse), its one idea, its Signature move and what it refuses. The tool checks the WORK (is the idea about this
// client and not the category, does the signature name a shape, does the refuse list bite, were the references really
// studied), never just that the call was made. It writes BOOK.md and sets task.book, which opens the Book gate.
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { dataDir as defaultDataDir, projectDir } from "../../core/paths.mjs";
import { loadState, updateState } from "../../core/state.mjs";
import { text } from "../../core/result.mjs";

/** Drip's own refuse list (content/rules/drip-book.md): at least one refusal in every Book matches one of these. */
export const DRIP_DEFAULTS = [
  { id: "blob-aurora-hero", label: "the blob / aurora hero", re: /\b(blobs?|aurora|mesh gradients?|glow(ing)? orbs?|blurred? (blobs?|orbs?)|ambient glow)\b/i },
  { id: "icon-card-bento", label: "a bento of icon cards", re: /\b(bentos?|icon[- ]cards?|cards? with icons?|feature cards?)\b/i },
  { id: "pill-above-h1", label: "a pill above the h1", re: /\b(pill|eyebrow|badge|chip)s?\b.{0,24}\b(above|over|before|on top of|atop)\b|\b(pill|eyebrow) (above|over) (the )?(h1|headline)/i },
  { id: "inter-only", label: "Inter as the only voice", re: /\binter\b|\bone typeface everywhere\b|\bdefault (sans|system) (font|face)\b/i },
  { id: "indigo-pink-gradient", label: "the indigo-to-pink gradient", re: /\b(indigo|purple|violet)\b.{0,20}\b(pink|magenta)\b|\b(purple|indigo|violet|pink) gradients?\b|\bgradients?\b/i },
  { id: "trusted-by-row", label: "a fake trusted-by row", re: /\btrusted by\b|\blogo (row|wall|strip|cloud)\b|\bfake (logos?|testimonials?|social proof)\b|\bsocial proof (row|strip)\b/i },
  { id: "unlock-elevate", label: "Unlock / Elevate copy", re: /\b(unlock|elevate|supercharge|seamless(ly)?|revolutioni[sz]e|empower|next[- ]gen)\b/i },
  { id: "centred-hero-three-cards", label: "a centred hero followed by 3 equal cards", re: /\b(cent(red|ered) hero|three equal cards|3 equal cards|equal cards|3 cards|three cards|hero (then|followed by) (three|3))\b/i },
  { id: "launch-film-default", label: "the launch film as the default", re: /\blaunch[- ]film\b|\bgemini[- ]style\b|\bwords rise one per beat\b/i },
  { id: "flat-board-default", label: "the flat brand board as the default", re: /\b(flat )?(brand|logo) board\b|\bflat (mark|logo|board)\b.{0,20}\bdefault\b/i },
];

/** Which of Drip's defaults a refuse item names, as [{ id, label, item }]. */
export function matchDefaults(items = []) {
  const hits = [];
  for (const item of items) for (const d of DRIP_DEFAULTS) if (d.re.test(String(item))) hits.push({ id: d.id, label: d.label, item });
  return hits;
}

// ---- the muses --------------------------------------------------------------------------------------------------------

/** content/data/muses.json: { muses: [{ id, name, kind: [...], style, signature: [...], see, avoid }] }. null when the file is absent. */
export function loadMuses({ dataDir = defaultDataDir, file } = {}) {
  try {
    const j = JSON.parse(fs.readFileSync(file || path.join(dataDir, "muses.json"), "utf8"));
    return Array.isArray(j?.muses) ? j.muses : [];
  } catch {
    return null;
  }
}

const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
export const findMuse = (muses, name) => {
  const n = norm(name);
  return n ? (muses || []).find((m) => norm(m.id) === n || norm(m.name) === n) || null : null;
};

// ---- the vocabularies the checks use ----------------------------------------------------------------------------------

const CATEGORY = new Set(["ai", "saas", "platform", "app", "apps", "software", "tool", "tools", "solution", "solutions", "startup", "product", "website", "site", "service", "system", "dashboard"]);
const GENERIC = new Set(["a", "an", "the", "modern", "smart", "powerful", "new", "next", "gen", "intelligent", "simple", "beautiful", "clean", "all", "in", "one", "seamless", "innovative", "better", "easy", "fast", "ai", "powered", "driven", "based", "cloud", "digital", "online", "your", "our", "my"]);
const SLOP_IDEA = /\b(unlock|elevate|supercharge|revolutioni[sz]e|empower|seamless(ly)?|game[- ]chang\w*|cutting[- ]edge|next[- ]gen\w*)\b/i;

const SHAPE = "circle ring dot disc disk arc half-disc semicircle square rectangle block slab triangle wedge diagonal stripe stripes band line lines grid column row cut notch fold crop frame border window arrow cross plus star ribbon pillar stack step steps slice sliver bar bars dash wave curve spiral cube sphere shadow outline silhouette mask stamp seal tag corner edge sticker tile pixel pixels".split(" ");
const TYPEV = "type typeface typography letter letters glyph glyphs serif sans wordmark monogram caps numeral numerals baseline kerning ligature counter weight headline word words initial initials ampersand lettering".split(" ");
const MOTIONV = "cut fold stamp pour orbit slide wipe snap pan zoom flip drop rise reveal swing spin rotate tumble pull push peel burn wind unwind morph crossfade stagger bounce scrub scroll roll shuffle trace draw erase hold drag settle punch".split(" ");
const FORMS = new Set([...SHAPE, ...TYPEV, ...MOTIONV]);
const stem = (w) => w.replace(/(ing|ed|es|s)$/, "");

/** Does the signature name a concrete form (a noun from the shape, type or motion vocabularies)? */
export function namesForm(signature) {
  const words = norm(signature).split(" ");
  return words.some((w) => FORMS.has(w) || FORMS.has(stem(w)) || FORMS.has(`${stem(w)}e`));
}

/** The idea's subject (before "for", "that", ":" ...) is only category words: "An AI platform for teams". */
export function ideaIsCategory(idea) {
  const s = String(idea || "").trim();
  const subject = s.split(/\s+(?:for|that|which|who|where|to|of|in|with|about|built|made|helping|helps)\s+|[,:;—–-]\s+/i)[0] || s;
  const toks = norm(subject).split(" ").filter(Boolean);
  const real = toks.filter((t) => !GENERIC.has(t) && !CATEGORY.has(t));
  return toks.length > 0 && real.length === 0 && toks.some((t) => CATEGORY.has(t));
}

// ---- the check ---------------------------------------------------------------------------------------------------------

const studiedIds = (task) => [
  ...(task?.refs?.studied || []).flatMap((s) => [s.key, s.designer, s.source, s.url]),
  ...(task?.motion?.studied || []).flatMap((s) => [s.source, s.url]),
  ...(task?.museSystems || []).flatMap((s) => [`design-md:${s.id}`, s.id]), // brand systems read with muse_system
  ...(task?.logoRefs || []).flatMap((s) => [`logo:${s.f}`]), // logos studied with logo_library
]
  .filter(Boolean)
  .map((x) => String(x).toLowerCase());

const studiedText = (task) => [
  ...(task?.refs?.studied || []).map((s) => `${s.key} ${s.designer} ${s.source} ${s.take}`),
  ...(task?.motion?.studied || []).map((s) => `${s.source} ${s.role}`),
  ...(task?.museSystems || []).map((s) => `design-md:${s.id} ${s.id} ${s.name}`),
].join(" \n ").toLowerCase();

/** A reference id the task studied (loosely: the key, the site or the designer, either containing the other). */
export function isStudied(ref, task) {
  const r = String(ref || "").toLowerCase().trim();
  if (r.length < 3) return false;
  const bare = r.replace(/^https?:\/\/(www\.)?/, "").replace(/\/+$/, "");
  return studiedIds(task).some((id) => {
    const i = id.replace(/^https?:\/\/(www\.)?/, "").replace(/\/+$/, "");
    return i === bare || (bare.length >= 4 && i.includes(bare)) || (i.length >= 4 && bare.includes(i));
  });
}

/** Has this task studied a reference of the named person (their name, or their surname, in a studied record)? */
export function studiedOf(name, task) {
  const n = norm(name);
  if (!n) return false;
  const body = norm(studiedText(task));
  const surname = n.split(" ").filter((w) => w.length > 2).at(-1);
  return body.includes(n) || (!!surname && surname.length >= 4 && body.includes(surname));
}

/**
 * Checks a Book on its work. Returns { errors: [...], notes: [...], museName, kindOk }. Every reason at once.
 * `muses` is the loaded list (null when muses.json is absent).
 */
export function validateBook(book, { task = null, muses = null } = {}) {
  const errors = [];
  const notes = [];
  const clean = (a) => (Array.isArray(a) ? a.map((x) => String(x || "").trim()).filter(Boolean) : []);
  const museName = String(book.muse || "").trim();
  const idea = String(book.idea || "").trim();
  const signature = String(book.signature || "").trim();
  const refuse = clean(book.refuse);
  const refs = clean(book.references);

  // The muse: an id in muses.json, or a named person with at least one studied reference of theirs.
  const found = findMuse(muses, museName);
  if (!museName) errors.push("muse: name who this design follows (an id from muses.json, or a person you studied)");
  else if (found) notes.push(`muse: ${found.name} (${found.id})`);
  else if (!studiedOf(museName, task))
    errors.push(`muse: "${museName}" is not in muses.json and none of your studied references is theirs. Study at least one of their works first (refs_study / motion_study), or pick a muse from the list${muses?.length ? ` (${muses.slice(0, 8).map((m) => m.id).join(", ")}, ...)` : ""}`);

  // The idea: one sentence, taken from this client, not from the category.
  if (!idea) errors.push("idea: one sentence the whole design is built on");
  else {
    if (idea.length > 140) errors.push(`idea: ${idea.length} characters; 140 at most. One sentence a stranger could repeat`);
    if (idea.split(/\s+/).length < 4) errors.push("idea: too short to be an idea. Say the move, from this client's own product, place, history, material or verb");
    if (ideaIsCategory(idea)) errors.push(`idea: "${idea}" describes the category (AI, SaaS, platform, app), not this client. Take the idea from their product, place, history, material or verb: what do they do that no competitor does?`);
    if (SLOP_IDEA.test(idea)) errors.push("idea: marketing words (unlock, elevate, seamless...) are the category talking. Say the thing itself");
  }

  // The signature: a concrete form.
  if (!signature) errors.push("signature: the one move only this design makes, repeated on 3+ surfaces (a shape, a crop, a type trick, a motion verb)");
  else if (!namesForm(signature)) errors.push(`signature: "${signature}" does not name a concrete form. Name a shape, a type move or a motion verb (a quarter-circle crop, an oversized numeral, a hard cut on the beat)`);

  // The refuse list: 3+, and at least one is one of Drip's own defaults.
  if (refuse.length < 3) errors.push(`refuse: ${refuse.length} items; at least 3. What this design will not do (a design with no refusals has no point of view)`);
  else if (!matchDefaults(refuse).length)
    errors.push(`refuse: none of your ${refuse.length} refusals names one of Drip's own defaults (${DRIP_DEFAULTS.map((d) => d.label).join("; ")}). Refuse at least one: they are what every task drifts to`);

  // The references: at least 2, really studied.
  if (refs.length < 2) errors.push(`references: ${refs.length} listed; at least 2 studied ones (the ids you passed to refs_study, or the films you passed to motion_study)`);
  else {
    const open = refs.filter((r) => !isStudied(r, task));
    const ok = refs.length - open.length;
    if (ok < 2) errors.push(`references: only ${ok} of ${refs.length} were studied in this task (not studied: ${open.slice(0, 4).join(", ")}). Study them first (refs_study / motion_study), then list them`);
  }

  if (book.principles != null && (clean(book.principles).length < 3 || clean(book.principles).length > 5)) errors.push("principles: 3 to 5, each one a rule the critic can check");
  if (book.motionVerbs != null && (clean(book.motionVerbs).length < 1 || clean(book.motionVerbs).length > 2)) errors.push("motionVerbs: 1 or 2 (the whole design moves with only these)");
  return { errors, notes, muse: found };
}

// ---- the file ----------------------------------------------------------------------------------------------------------

const list = (a) => clean2(a).map((x) => `- ${x}`).join("\n");
const clean2 = (a) => (Array.isArray(a) ? a.map((x) => String(x || "").trim()).filter(Boolean) : []);

export function renderBook(book, { muse = null, task = null } = {}) {
  const principles = clean2(book.principles);
  const verbs = clean2(book.motionVerbs);
  const also = clean2(book.alsoFrom);
  return [
    `# BOOK: ${task?.title || book.idea}`,
    "",
    book.motto ? `*${String(book.motto).trim()}*\n` : "",
    `**Muse:** ${book.muse}${muse ? ` (${muse.style})` : ""}${also.length ? `. Also from: ${also.join(", ")}` : ""}`,
    muse?.avoid ? `**Copying them badly looks like:** ${muse.avoid}` : "",
    "",
    `**The idea:** ${book.idea.trim()}`,
    book.motive ? `**Motive:** ${String(book.motive).trim()}` : "",
    `**The Signature:** ${book.signature.trim()}  (repeat it on at least 3 surfaces: hero, a section, the logo or the motion)`,
    "",
    principles.length ? `## Principles (each is checked by the critic)\n${principles.map((p, i) => `${i + 1}. ${p}`).join("\n")}\n` : "",
    `## Refuse (breaking one is a blocker)\n${list(book.refuse)}\n`,
    book.paletteStory ? `**Palette story:** ${String(book.paletteStory).trim()}` : "",
    book.typeVoice ? `**Type voice:** ${String(book.typeVoice).trim()}` : "",
    verbs.length ? `**Motion verbs:** ${verbs.join(", ")}` : "",
    "",
    clean2(book.references).length ? `## References (studied)\n${list(book.references)}\n` : "",
    "## Tests the critic runs",
    "- Swap test: put a competitor's name on it. If it still works, it is not unique (capped at 6).",
    "- Squint test: blurred, it can still be told from the three references side by side.",
    "- Signature: present on 3 or more surfaces.",
    "",
  ]
    .filter((x) => x !== "")
    .join("\n")
    .replace(/\n{3,}/g, "\n\n");
}

/** The Book's text for a task (the file task.book.path points at, else BOOK.md at the project root), or null. */
export function readBook(task, root = projectDir()) {
  const cands = [task?.book?.path && path.resolve(root, task.book.path), path.join(root, "BOOK.md")].filter(Boolean);
  for (const f of cands) {
    try {
      return { file: f, text: fs.readFileSync(f, "utf8") };
    } catch {
      /* next */
    }
  }
  return null;
}

/** Pulls the motion verbs out of a Book's text (the line "**Motion verbs:** a, b"). */
export function bookVerbs(bookText) {
  const m = String(bookText || "").match(/\*\*Motion verbs:\*\*\s*(.+)/i);
  return m ? m[1].split(/[,;]/).map((x) => x.trim().toLowerCase()).filter(Boolean) : [];
}

const swapQuestion = (book) =>
  `SWAP TEST (answer it in your reply to the user, in one or two lines): put the name of the client's closest competitor on this design. Does it still work? "${String(book.signature).trim()}" has to be something that competitor could not have, or change the idea (never the colour).`;

export function register(server, ctx) {
  server.registerTool(
    "drip_book",
    {
      title: "Write the Book (who this follows, its idea, what it refuses)",
      description:
        "The Drip Book, for a design that has no look yet (a landing page, a brand, a logo, a film, art; skip it inside an app that has a system): it picks the Muse (a person or studio this design follows, hard), the one IDEA (a sentence from this client's own product, place, history, material or verb, never the category), the SIGNATURE (one concrete move only this design makes, repeated on 3+ surfaces), and the REFUSE list (3+ things it will not do, at least one of Drip's own defaults). " +
        "It checks the work: the muse is in muses.json or was studied (refs_study / motion_study); the idea is 140 characters at most and not 'an AI platform for teams'; the signature names a shape, a type move or a motion verb; refuse has 3+ items; 2+ references were really studied. It writes BOOK.md (next to the page, else the project root), opens the Book gate, and returns a swap-test question to answer in your reply. " +
        'Example: drip_book({ muse: "saul-bass", idea: "Every vineyard row is a stripe on the label", signature: "a single diagonal cut across hero, logo and film", refuse: ["a blob hero", "Inter everywhere", "a trusted-by row"], references: ["site:aesop.com", "L3-7"], motionVerbs: ["cut"] })',
      inputSchema: {
        muse: z.string().describe("An id from muses.json (e.g. saul-bass), a named person/studio you studied at least one work of, or a brand system you read with muse_system (e.g. design-md:stripe)"),
        alsoFrom: z.array(z.string()).optional().describe("Second influences, each for one thing"),
        idea: z.string().describe("One sentence (140 characters at most) the whole design is built on, from this client's own subject. Never the category ('an AI platform for teams')"),
        motto: z.string().optional().describe("A line that says it (optional)"),
        motive: z.string().optional().describe("Why this client should be recognisable at a glance"),
        principles: z.array(z.string()).optional().describe("3-5 rules, each checkable by the critic (commit to one family; scale is the voice; shape before decoration...)"),
        signature: z.string().describe("The one move only this design makes: a shape, a crop, a type trick or a motion verb (concrete, with a noun)"),
        refuse: z.array(z.string()).describe("3 or more things this design refuses; at least one matches a Drip default (blob/aurora hero, icon-card bento, pill above h1, Inter only, indigo-pink gradient, fake trusted-by row, Unlock/Elevate copy, centred hero + 3 equal cards, the launch film or the flat brand board as the default)"),
        paletteStory: z.string().optional().describe("The colour story at page scale, in a line"),
        typeVoice: z.string().optional().describe("The type voice: families used with range"),
        motionVerbs: z.array(z.string()).optional().describe("1-2 verbs the whole design moves with (cut, fold, stamp, pour, orbit...)"),
        references: z.array(z.string()).describe("2 or more studied reference ids: refs_study keys (board numbers, L3-7, site:domain) or the films you motion_study'd"),
        out: z.string().optional().describe("Where to write BOOK.md (default: the page folder from layout_deal, else the project root)"),
      },
    },
    async (args) => {
      const { task } = loadState();
      if (!task) return text("No Drip task is active. Call drip_start first.", true);
      const muses = loadMuses();
      const { errors, notes, muse } = validateBook(args, { task, muses });
      if (errors.length) return text(`The Book is not ready (${errors.length}):\n${errors.map((e) => `- ${e}`).join("\n")}\n\nFix these and call drip_book again. The Book gate stays closed until it passes.`, true);
      const root = projectDir();
      const rel = args.out || (task.page?.dir ? path.join(task.page.dir, "BOOK.md") : "BOOK.md");
      const dest = path.resolve(root, rel);
      const body = renderBook(args, { muse, task });
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, body);
      const stored = path.relative(root, dest).replace(/\\/g, "/") || "BOOK.md";
      updateState((st) => {
        if (st.task) st.task.book = { path: stored, muse: String(args.muse).trim(), signature: String(args.signature).trim(), at: new Date().toISOString(), verbs: clean2(args.motionVerbs), refuse: clean2(args.refuse), idea: String(args.idea).trim() };
      });
      return text(
        `Book written: ${stored}. ${notes.join(". ")}${notes.length ? ". " : ""}The Book gate is open.\n\n${body}\n${swapQuestion(args)}\n` +
          "The Book overrides Drip's defaults: pick the deal's options by it, reject any option that matches its refuse list, and keep the Signature on three surfaces. The critic judges against this file.",
      );
    },
  );
}
