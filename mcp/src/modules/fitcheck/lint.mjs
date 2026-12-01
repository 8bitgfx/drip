// Static slop / polish checks. Rules are data: content/data/slop.json (+ <project>/.drip/slop.json).
// No dependencies: the PostToolUse hook imports this file directly.
import fs from "node:fs";
import path from "node:path";
import { packDir } from "../../core/packs.mjs";
import { dataDir, projectDripDir } from "../../core/paths.mjs";
import { loadState } from "../../core/state.mjs";

function readRules(file) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8")).rules || [];
  } catch {
    return [];
  }
}

export function loadRules(cwd) {
  const rules = [...readRules(path.join(dataDir, "slop.json")), ...readRules(path.join(projectDripDir(cwd), "slop.json"))];
  // Niche packs in use add their own amateur tells.
  for (const id of loadState(cwd).task?.packs || []) {
    const dir = packDir(id, cwd);
    if (dir) rules.push(...readRules(path.join(dir, "slop.json")).map((r) => ({ ...r, id: `${id}:${r.id}` })));
  }
  return rules;
}

/**
 * Lint one file's text. Returns [{ id, severity, line, message, fix, count }].
 * Rule fields beyond pattern: min (at least this many matches), distinct (at least this many different matched strings),
 * multiline (match across lines in the whole source), unless (skip when the file also matches this), skipWhen (a tool id
 * in opts.skip: the external linter that covers this rule runs on this file, so the regex stays quiet).
 */
export function lintText(source, rules, opts = {}) {
  const out = [];
  const lines = source.split("\n");
  const skip = opts.skip || new Set();
  for (const r of rules) {
    if (r.skipWhen && skip.has(r.skipWhen)) continue;
    let re;
    try {
      re = new RegExp(r.pattern, `${(r.flags || "").replace("g", "")}g`);
    } catch {
      continue;
    }
    if (r.unless && new RegExp(r.unless, "i").test(source)) continue;
    const hits = [];
    const found = [];
    if (r.multiline) {
      for (const m of source.matchAll(re)) {
        hits.push(source.slice(0, m.index).split("\n").length);
        found.push(m[0]);
      }
    } else {
      lines.forEach((l, i) => {
        re.lastIndex = 0;
        for (const m of l.matchAll(re)) {
          hits.push(i + 1);
          found.push(m[0]);
        }
      });
    }
    if (!hits.length || hits.length < (r.min || 1)) continue;
    if (r.distinct && new Set(found.map((x) => x.toLowerCase())).size < r.distinct) continue;
    out.push({ id: r.id, severity: r.severity || "warn", line: hits[0], count: hits.length, message: r.message, fix: r.fix });
  }
  // Too many font families in one file.
  // @font-face blocks declare font files (several weights and styles of one family), not the faces a design uses.
  const used = source.replace(/@font-face\s*\{[^}]*\}/gi, "");
  const families = new Set([...used.matchAll(/font-family:\s*([^;}{]+)/gi)].map((m) => m[1].split(",")[0].trim().replace(/['"]/g, "").toLowerCase()));
  if (families.size > 3) out.push({ id: "font-families", severity: "warn", line: 1, count: families.size, message: `${families.size} font families in one file.`, fix: "One pairing: a display face and a text face (drip_guide type)." });
  return out;
}

/** opts.skipTools: tool ids (e.g. "shadcn") whose external linter runs on React files, so rules flagged skipWhen are skipped there. */
export function lintFiles(files, cwd, opts = {}) {
  const rules = loadRules(cwd);
  const results = [];
  for (const f of files) {
    let src;
    try {
      src = fs.readFileSync(f, "utf8");
    } catch {
      continue;
    }
    const skip = opts.skipTools?.size && /\.(jsx|tsx)$/.test(f) ? opts.skipTools : undefined;
    for (const issue of lintText(src, rules, { skip })) results.push({ file: f, ...issue });
  }
  return results;
}

export function formatIssues(issues, cwd) {
  if (!issues.length) return "No slop or polish issues found by the static checks (that does not replace looking at it).";
  const order = { error: 0, warn: 1, info: 2 };
  return issues
    .sort((a, b) => order[a.severity] - order[b.severity])
    .map((i) => `${i.severity.toUpperCase()} ${path.relative(cwd || process.cwd(), i.file)}:${i.line} [${i.id}${i.count > 1 ? ` x${i.count}` : ""}] ${i.message} -> ${i.fix}`)
    .join("\n");
}
