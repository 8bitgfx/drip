// Guides are the deep instructions. They live as Markdown in the plugin:
//   skills/drip-<topic>/guide.md            -> topic "<topic>"          (e.g. "color")
//   skills/drip-<topic>/reference/<x>.md    -> topic "<topic>/<x>"      (e.g. "color/dark-mode")
//   skills/drip/guide.md                    -> topic "loop"
//   rules/<x>.md                            -> topic "rules/<x>"        (e.g. "rules/slop-tells")
//   skills/<name>/SKILL.md                  -> topic "<name>"           (vendored skills, e.g. "animate")
//   skills/<name>/<FILE>.md                 -> topic "<name>/<file>"    (e.g. "animate/recipes"; its references/ folder too: "cinetic-studio/launch")
// The agent reads them through drip_guide; only the skill named drip is ever offered to it by the host.
import fs from "node:fs";
import path from "node:path";
import { readPackFile } from "./packs.mjs";
import { examplesDir, rulesDir, skillsDir } from "./paths.mjs";
import { VENDORED_SKILLS } from "./skillpicks.mjs";

// Topics renamed in 0.14: the old name still resolves (to the new file, or to the old one until the rename lands).
export const TOPIC_ALIASES = { "logo/house-style": "logo/flat-mark", "video/house-style": "video/launch-film", motion: "interaction" };

function topicFile(topic) {
  const t = topic.trim().replace(/^drip-/, "").replace(/\.md$/, "");
  if (TOPIC_ALIASES[t]) {
    const renamed = topicFileOf(TOPIC_ALIASES[t]);
    return fs.existsSync(renamed) ? renamed : topicFileOf(t);
  }
  const f = topicFileOf(t);
  const old = Object.keys(TOPIC_ALIASES).find((k) => TOPIC_ALIASES[k] === t);
  return !fs.existsSync(f) && old ? topicFileOf(old) : f;
}

function topicFileOf(t) {
  if (t === "loop" || t === "drip") return path.join(skillsDir, "drip", "guide.md");
  if (t === "playbook") return path.join(skillsDir, "drip", "playbook.md");
  if (t === "fast") return path.join(skillsDir, "drip", "fast.md");
  if (t === "swarm") return path.join(skillsDir, "drip", "fast.md"); // Swarm Mode is built into the fast loop's Roles
  if (t === "taste") return path.join(skillsDir, "drip", "taste.md");
  if (t === "effects") return path.join(skillsDir, "drip", "effects.md"); // the effects catalogue, read on demand
  if (t === "craft" || t === "apple") return path.join(rulesDir, `${t}.md`); // alias of rules/craft, rules/apple
  if (t.startsWith("rules/")) return path.join(rulesDir, `${t.slice(6)}.md`);
  if (t.startsWith("examples/")) return path.join(examplesDir, `${t.slice(9)}.md`);
  const [skill, ...rest] = t.split("/");
  if (VENDORED_SKILLS.includes(skill)) return path.join(skillsDir, skill, rest.length ? vendoredFile(skill, rest.join("/")) : "SKILL.md");
  const dir = path.join(skillsDir, `drip-${skill}`);
  return rest.length ? path.join(dir, "reference", `${rest.join("/")}.md`) : path.join(dir, "guide.md");
}

/** "recipes" -> "RECIPES.md": the extra files of a vendored skill, whatever case they are asked for in. */
function vendoredFile(skill, name) {
  const dir = path.join(skillsDir, skill);
  const want = name.toLowerCase();
  return vendoredDocs(dir).find((f) => docName(f) === want) || `${name}.md`;
}
/** A vendored skill's guides besides SKILL.md: beside it and in references/. */
const vendoredDocs = (dir) =>
  ["", "references"].flatMap((sub) => {
    const d = path.join(dir, sub);
    return fs.existsSync(d) ? fs.readdirSync(d).filter((f) => f.endsWith(".md") && f !== "SKILL.md").map((f) => path.join(sub, f)) : [];
  });
const docName = (f) => path.basename(f, ".md").toLowerCase();
const vendoredExtras = (skill) => vendoredDocs(path.join(skillsDir, skill)).map((f) => `${skill}/${docName(f)}`);

/** The folder of a vendored skill that ships scripts, so an agent reading it through drip_guide can run them. */
export function scriptsHome(topic) {
  const skill = normalizeTopic(topic).split("/")[0];
  const dir = path.join(skillsDir, skill);
  return VENDORED_SKILLS.includes(skill) && fs.existsSync(path.join(dir, "scripts")) ? dir : null;
}

export function normalizeTopic(topic) {
  if (/^pack:/.test(topic.trim())) return topic.trim();
  const t = topic.trim().replace(/^drip-/, "").replace(/\.md$/, "");
  return t === "drip" ? "loop" : TOPIC_ALIASES[t] || t;
}

export function readGuide(topic) {
  // Niche packs: "pack:<id>" (its guide.md) or "pack:<id>/<file>" (genres, artists, critic, queries…)
  const pk = topic.trim().match(/^pack:([a-z0-9-]+)(?:\/([a-z-]+))?$/);
  if (pk) {
    const file = pk[2] ? (pk[2].includes(".") ? pk[2] : `${pk[2]}.md`) : "guide.md";
    const body = readPackFile(pk[1], file);
    // The guide carries what the pack learned on later tasks (the user's reactions, the critic's findings).
    const learned = !pk[2] && readPackFile(pk[1], "learned.md");
    return body && learned ? `${body}\n\n## Learned on later tasks (newest last; these win over the guide above)\n${learned.split("\n").slice(-60).join("\n")}` : body;
  }
  const file = topicFile(topic);
  if (!fs.existsSync(file)) return null;
  const raw = fs.readFileSync(file, "utf8");
  return stripSources(path.basename(file) === "SKILL.md" ? raw.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "") : raw);
}

/** Drops "## Sources" / "## Credits" sections (attribution lives in CREDITS.md) and source HTML comments. */
export function stripSources(md) {
  return String(md)
    .replace(/\n#{2,3} (Sources|Credits|References used)\b[\s\S]*?(?=\n#{1,3} |$)/gi, "\n")
    .replace(/<!--\s*(Method adapted|Sources?|Adapted)[\s\S]*?-->/gi, "")
    .trimEnd() + "\n";
}

/** Every topic that exists, with its first heading, for the index. */
export function listGuides() {
  const out = [];
  const add = (topic, file) => {
    const first = fs.readFileSync(file, "utf8").split("\n").find((l) => l.startsWith("# ")) || "";
    out.push({ topic, title: first.replace(/^#\s*/, "") });
  };
  if (fs.existsSync(examplesDir)) for (const f of fs.readdirSync(examplesDir).filter((f) => f.endsWith(".md"))) add(`examples/${f.slice(0, -3)}`, path.join(examplesDir, f));
  if (fs.existsSync(rulesDir)) for (const f of fs.readdirSync(rulesDir).filter((f) => f.endsWith(".md"))) add(`rules/${f.slice(0, -3)}`, path.join(rulesDir, f));
  for (const t of ["craft", "apple"]) if (fs.existsSync(path.join(rulesDir, `${t}.md`))) add(t, path.join(rulesDir, `${t}.md`));
  if (fs.existsSync(path.join(skillsDir, "drip", "effects.md"))) add("effects", path.join(skillsDir, "drip", "effects.md"));
  if (fs.existsSync(skillsDir))
    for (const d of fs.readdirSync(skillsDir)) {
      if (VENDORED_SKILLS.includes(d)) {
        add(d, path.join(skillsDir, d, "SKILL.md"));
        for (const x of vendoredExtras(d)) add(x, topicFileOf(x));
        continue;
      }
      const topic = d === "drip" ? "loop" : d.replace(/^drip-/, "");
      const guide = path.join(skillsDir, d, "guide.md");
      if (fs.existsSync(guide)) add(topic, guide);
      if (d === "drip" && fs.existsSync(path.join(skillsDir, d, "playbook.md"))) add("playbook", path.join(skillsDir, d, "playbook.md"));
      if (d === "drip" && fs.existsSync(path.join(skillsDir, d, "fast.md"))) add("fast", path.join(skillsDir, d, "fast.md"));
      const ref = path.join(skillsDir, d, "reference");
      if (fs.existsSync(ref)) for (const f of fs.readdirSync(ref).filter((f) => f.endsWith(".md"))) add(`${topic}/${f.slice(0, -3)}`, path.join(ref, f));
    }
  return out;
}

/** Sub-topics of a topic (its reference files), to point Claude at the deeper reads. */
export function subTopics(topic) {
  const t = normalizeTopic(topic);
  if (t.includes("/")) return [];
  if (VENDORED_SKILLS.includes(t)) return vendoredExtras(t);
  const dir = path.join(skillsDir, t === "loop" ? "drip" : `drip-${t}`, "reference");
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => f.endsWith(".md")).map((f) => `${t}/${f.slice(0, -3)}`);
}
