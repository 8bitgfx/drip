// UI lint: one merged list from the design-system linters that are installed, plus Drip's own token drift.
//
//   runUiLint({ root, files, config, adapters, only }) -> { findings, notes, tools, hash }
//   finding: { source: "shadcn" | "react-doctor" | "design.md" | "drip", rule, severity, file, line, message, fix }
//
// External linters are optional and never installed during a check. They are found in <project>/node_modules or
// ~/.drip/tools/node_modules; a missing one is a one-line note. `drip doctor --fix` offers to install them (installUiTools).
//   shadcn       @shadcn/lint (MIT): an ESLint plugin, run through ESLint's Node API with an inline config.
//   react-doctor react-doctor (MIT): its CLI, text output parsed tolerantly. React projects only; never in hooks.
//   design.md    @google/design.md (Apache-2.0): lint() on the project's DESIGN.md.
//   drip         token drift: raw hex, radii, font families, font sizes and spacing that are not tokens.
// Tests inject `adapters` ({ id: { detect, run } }), so nothing here touches the network.
import { execFile, spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { hashText } from "./indexer/extract.mjs";
import { homeDripDir, projectDir } from "./paths.mjs";
import { relPath } from "./util.mjs";

export const toolsDir = () => path.join(process.env.DRIP_HOME || homeDripDir, "tools");
const searchDirs = (root) => [path.join(root, "node_modules"), path.join(toolsDir(), "node_modules")];

/** The npm packages behind each linter: what `drip doctor` lists and --fix installs. */
export const UI_TOOLS = {
  shadcn: { label: "@shadcn/lint (shadcn rules)", packages: ["@shadcn/lint", "eslint"] },
  "react-doctor": { label: "react-doctor (React project health)", packages: ["react-doctor"] },
  "design.md": { label: "@google/design.md (DESIGN.md lint)", packages: ["@google/design.md"] },
};
export const installCommand = (id) => `npm install --prefix "${toolsDir()}" ${UI_TOOLS[id].packages.join(" ")}`;

/** An installed package: { dir, version, pkg } or null. */
export function findPackage(root, name) {
  for (const base of searchDirs(root)) {
    const dir = path.join(base, ...name.split("/"));
    try {
      const pkg = JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8"));
      return { dir, version: pkg.version || "?", pkg };
    } catch {
      /* not here */
    }
  }
  return null;
}

const pick = (v) => {
  if (typeof v === "string") return v;
  if (!v || typeof v !== "object") return null;
  for (const k of ["import", "node", "default", "require"]) {
    const r = pick(v[k]);
    if (r) return r;
  }
  return null;
};

/** The file an import of `name` (or `name/sub`) reaches, from the package's exports map. */
export function packageEntry(found, sub = ".") {
  const ex = found.pkg.exports;
  let rel = null;
  if (ex) rel = pick(typeof ex === "string" || Array.isArray(ex) ? (sub === "." ? ex : null) : ex[sub]);
  if (!rel && sub === ".") rel = found.pkg.module || found.pkg.main || "index.js";
  return rel ? path.join(found.dir, rel) : null;
}

const importFrom = (file) => import(pathToFileURL(file).href);
const F = (source, rule, severity, file, line, message, fix) => ({ source, rule, severity, file, line, message, fix });
const norm = (s) => (/^(error|err|fatal|critical)$/i.test(s) ? "error" : /^(warn|warning|medium)$/i.test(s) ? "warn" : "info");
const stripAnsi = (s) => String(s).replace(/\x1b\[[0-9;]*[A-Za-z]/g, "");

// ---- shadcn/lint ----
const SHADCN_RULES = { "no-raw-colors": "error", "no-inline-styles": "error", "no-restyle": "error", "no-unknown-classes": "warn", "no-arbitrary-values": "warn", "require-static-classes": "warn" };
const SHADCN_FIX = {
  "no-raw-colors": "Use a semantic colour class (bg-primary, text-muted-foreground) or a token, not a raw colour.",
  "no-arbitrary-values": "Use a scale value (p-4, text-sm) or add the value to the theme as a token.",
  "no-inline-styles": "Move the style into classes or a token; no style={{ }} on components.",
  "no-restyle": "Do not restyle a shadcn component from outside: use its variant or props, or change the component's own file.",
  "no-unknown-classes": "Use a class the theme defines, or add it to the theme.",
  "require-static-classes": "Write class names as static strings (or cva variants) so they can be checked and generated.",
};

const shadcn = {
  detect: (root) => {
    const lint = findPackage(root, "@shadcn/lint");
    const eslint = findPackage(root, "eslint");
    return lint && eslint ? { version: `${lint.version} (eslint ${eslint.version})`, lint, eslint } : null;
  },
  async run({ root, files, found }) {
    const tsx = files.filter((f) => /\.(jsx|tsx)$/.test(f));
    if (!tsx.length) return { findings: [], note: "shadcn: no .tsx/.jsx files" };
    if (Number(String(found.eslint.version).split(".")[0]) < 9) return { findings: [], note: "shadcn: needs ESLint 9 or newer (flat config)" };
    const { ESLint } = await importFrom(packageEntry(found.eslint));
    const mod = await importFrom(packageEntry(found.lint));
    const plugin = mod.default ?? mod;
    const available = Object.keys(plugin.rules || SHADCN_RULES);
    const rules = Object.fromEntries(Object.entries(SHADCN_RULES).filter(([k]) => available.includes(k)).map(([k, v]) => [`shadcn/${k}`, v]));
    const tsParser = findPackage(root, "@typescript-eslint/parser");
    const parser = tsParser ? (await importFrom(packageEntry(tsParser))).default ?? (await importFrom(packageEntry(tsParser))) : undefined;
    const eslint = new ESLint({
      cwd: root,
      overrideConfigFile: true, // an inline config: the user's own ESLint setup is never read or changed
      ignore: false,
      overrideConfig: [{ files: ["**/*.{js,jsx,ts,tsx}"], plugins: { shadcn: plugin }, languageOptions: { ecmaVersion: "latest", sourceType: "module", ...(parser ? { parser } : {}), parserOptions: { ecmaFeatures: { jsx: true } } }, rules }],
    });
    const results = await eslint.lintFiles(tsx.map((f) => path.resolve(root, f)));
    const findings = [];
    for (const r of results) {
      for (const m of r.messages) {
        if (!m.ruleId) continue; // parse errors are the project's own lint's business
        const id = m.ruleId.replace(/^shadcn\//, "");
        findings.push(F("shadcn", `shadcn/${id}`, m.severity === 2 ? "error" : "warn", relPath(root, r.filePath), m.line, m.message, SHADCN_FIX[id] || "See the @shadcn/lint rule documentation."));
      }
    }
    return { findings };
  },
};

// ---- react-doctor ----
/** Parse react-doctor's text output into findings; unknown formats come back as one raw finding (40 lines at most). */
export function parseReactDoctor(out, root) {
  const text = stripAnsi(out).replace(/\r/g, "");
  const lines = text.split("\n");
  const findings = [];
  let lastRule = "";
  lines.forEach((line, i) => {
    const loc = line.match(/([\w@()[\]./\\-]+\.(?:tsx?|jsx?|mjs|cjs|vue|svelte)):(\d+)(?::\d+)?/);
    const rule = line.match(/\b((?:react-doctor|react|rsc|next|a11y|perf|security|rn)[/:][\w-]+)\b/) || line.match(/\(([a-z][\w-]*\/[\w-]+)\)/);
    if (rule) lastRule = rule[1];
    if (!loc) return;
    const file = path.isAbsolute(loc[1]) ? relPath(root, loc[1]) : loc[1].replace(/^\.\//, "");
    const message = line.replace(loc[0], "").replace(/^[\s:–—✗✖×!⚠x•*-]+/, "").replace(/\s+/g, " ").trim() || (lines[i - 1] || "").trim() || "reported by react-doctor";
    findings.push(F("react-doctor", rule?.[1] || lastRule || "react-doctor/finding", /error|✗|✖|×/i.test(line) ? "error" : "warn", file, +loc[2], message.slice(0, 300), "Fix it at the file and line shown (run `npx react-doctor@latest` for the full explanation)."));
  });
  if (!findings.length && text.trim()) {
    const raw = lines.filter((l) => l.trim()).slice(0, 40).join("\n");
    findings.push(F("react-doctor", "react-doctor/raw", "info", undefined, undefined, `output in an unknown format (first lines):\n${raw}`, "Run `npx react-doctor@latest` yourself and read its report."));
  }
  return findings;
}

function binOf(found, name) {
  const b = found.pkg.bin;
  const rel = typeof b === "string" ? b : b?.[name] || b?.[Object.keys(b || {})[0]];
  return rel ? path.join(found.dir, rel) : null;
}

const reactDoctor = {
  detect: (root) => {
    const pkg = (() => {
      try {
        return JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
      } catch {
        return null;
      }
    })();
    if (!pkg || !(pkg.dependencies?.react || pkg.devDependencies?.react || pkg.peerDependencies?.react)) return { skip: "not a React project (no react dependency)" };
    const found = findPackage(root, "react-doctor");
    return found ? { version: found.version, found } : null;
  },
  async run({ root, found, exec = execFile }) {
    const bin = binOf(found.found || found, "react-doctor");
    if (!bin) return { findings: [], note: "react-doctor: no bin in its package.json" };
    const out = await new Promise((resolve) => {
      exec(process.execPath, [bin, "--no-telemetry"], { cwd: root, timeout: 90000, maxBuffer: 8 * 1024 * 1024, windowsHide: true, env: { ...process.env, CI: "1", FORCE_COLOR: "0" } }, (err, stdout, stderr) => resolve({ text: `${stdout || ""}\n${stderr || ""}`, timedOut: !!err?.killed }));
    });
    if (out.timedOut) return { findings: [], note: "react-doctor: timed out after 90 s" };
    return { findings: parseReactDoctor(out.text, root) };
  },
};

// ---- @google/design.md ----
const designMd = {
  detect: (root) => {
    const file = ["DESIGN.md", "design.md"].map((f) => path.join(root, f)).find((f) => fs.existsSync(f));
    if (!file) return { skip: "no DESIGN.md in the project" };
    const found = findPackage(root, "@google/design.md");
    return found ? { version: found.version, found, file } : null;
  },
  async run({ root, found, file }) {
    const entry = packageEntry(found.found || found, "./linter");
    if (!entry) return { findings: [], note: "design.md: the package has no ./linter export" };
    const mod = await importFrom(entry);
    const lint = mod.lint || mod.default?.lint || mod.default;
    const res = await lint(fs.readFileSync(file, "utf8"));
    const list = Array.isArray(res) ? res : res?.findings || [];
    const rel = relPath(root, file);
    return {
      findings: list.map((f) => F("design.md", `design.md/${f.rule || f.id || f.code || f.name || "finding"}`, norm(f.severity || f.level), rel, f.line ?? f.location?.line ?? f.position?.line, String(f.message || f.text || f.description || "").slice(0, 300), f.fix || f.suggestion || "Edit DESIGN.md (or the tokens it names) so the finding no longer applies.")),
    };
  },
};

// ---- Drip's own token drift ----
const HEX = /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g;
const ROLE_PX = [14, 17, 18, 19, 21, 22, 26, 34, 40, 56, 72]; // the seven roles across both ends of their clamps
const GENERIC = /^(ui-|system-ui|-apple|blinkmacsystemfont|sans-serif|serif|monospace|cursive|inherit|initial|unset|var\(|segoe ui|helvetica|arial|georgia|times|roboto|courier)/i;

/** Raw hex, radii, families, font sizes and spacing that are not tokens, over the given files (paths relative to root). */
export function tokenDrift(root, files) {
  const findings = [];
  const src = {};
  for (const f of files) {
    try {
      src[f] = fs.readFileSync(path.resolve(root, f), "utf8");
    } catch {
      /* gone */
    }
  }
  const names = Object.keys(src);
  const anyTokens = names.some((f) => /--[\w-]+\s*:\s*(?:#|oklch|rgb|hsl)/i.test(src[f]));
  const isTokensFile = (f) => /(?:tokens?|theme|variables|colors?|palette|tailwind\.config)[^/\\]*\.[a-z]+$/i.test(f);
  const lineOf = (text, idx) => text.slice(0, idx).split("\n").length;
  const radii = new Map();
  const families = new Map();
  const sizes = [];
  const spacing = [];
  for (const f of names) {
    const text = src[f];
    const component = /\.(tsx|jsx|vue|svelte|astro)$/.test(f);
    // 1. raw hex outside the tokens file (custom-property declarations and icon markup are fine)
    if (!isTokensFile(f) && (component || anyTokens)) {
      const hexes = [];
      let first = 0;
      text.split("\n").forEach((l, i) => {
        if (/^\s*--[\w-]+\s*:/.test(l) || /<(svg|path|circle|rect|g|stop)\b|\b(fill|stroke|stop-color)=/.test(l)) return;
        const m = l.match(HEX);
        if (m) {
          hexes.push(...m);
          if (!first) first = i + 1;
        }
      });
      if (hexes.length) findings.push(F("drip", "drip/raw-hex", "warn", f, first, `${hexes.length} raw hex colour(s) outside the tokens file (${[...new Set(hexes)].slice(0, 4).join(" ")})`, "Use a token (var(--color-*), a theme colour class) and define the colour once in the tokens file."));
    }
    for (const m of text.matchAll(/border-radius\s*:\s*([^;}"'`]+)|rounded-\[(\d+(?:\.\d+)?px)\]/g)) {
      const v = (m[2] || m[1]).trim().split(/\s+/)[0];
      if (/^(0|0px|50%|9999px|999px|100%|inherit|var\()/i.test(v) || /calc|var\(/.test(m[0])) continue;
      if (!radii.has(v)) radii.set(v, { file: f, line: lineOf(text, m.index) });
    }
    for (const m of text.matchAll(/font-family\s*:\s*([^;}{]+)/gi)) {
      const fam = m[1].split(",")[0].trim().replace(/['"]/g, "");
      if (!fam || GENERIC.test(fam) || /!important/.test(fam)) continue;
      if (!families.has(fam.toLowerCase())) families.set(fam.toLowerCase(), { name: fam, file: f, line: lineOf(text, m.index) });
    }
    if (!isTokensFile(f)) {
      for (const m of text.matchAll(/font-size\s*:\s*([\d.]+)(px|rem)\b|text-\[([\d.]+)(px|rem)\]/g)) {
        const n = +(m[1] || m[3]) * ((m[2] || m[4]) === "rem" ? 16 : 1);
        if (!ROLE_PX.some((r) => Math.abs(r - n) < 0.6) && (n < 56 || n > 72)) sizes.push({ v: `${Math.round(n * 10) / 10}px`, file: f, line: lineOf(text, m.index) });
      }
      for (const m of text.matchAll(/\b(?:padding|margin|gap)[\w-]*\s*:\s*([^;}{]+)/g)) {
        for (const px of m[1].matchAll(/(?<![\w.-])(\d+(?:\.\d+)?)px/g)) if (+px[1] > 2 && +px[1] % 4 !== 0) spacing.push({ v: `${px[1]}px`, file: f, line: lineOf(text, m.index) });
      }
    }
  }
  if (radii.size > 1) {
    const [, first] = [...radii.entries()][0];
    findings.push(F("drip", "drip/radius-values", "info", first.file, first.line, `${radii.size} different border-radius values (${[...radii.keys()].slice(0, 6).join(", ")})`, "Pick one radius token (two at most, nested as outer minus padding) and use it everywhere."));
  }
  if (families.size > 2) {
    const first = [...families.values()][0];
    findings.push(F("drip", "drip/font-families", "warn", first.file, first.line, `${families.size} font families (${[...families.values()].map((x) => x.name).slice(0, 5).join(", ")})`, "Two families at most: a display face and a text face (drip_guide type)."));
  }
  if (sizes.length) {
    findings.push(F("drip", "drip/font-size-off-roles", "info", sizes[0].file, sizes[0].line, `${sizes.length} font size(s) off the 7 type roles (${[...new Set(sizes.map((s) => s.v))].slice(0, 5).join(", ")})`, "Map each size to the nearest role token (--t-display ... --t-small)."));
  }
  if (spacing.length >= 3) {
    findings.push(F("drip", "drip/spacing-off-scale", "info", spacing[0].file, spacing[0].line, `${spacing.length} padding/margin/gap value(s) off the 4px scale (${[...new Set(spacing.map((s) => s.v))].slice(0, 5).join(", ")})`, "Use the spacing scale (4, 8, 12, 16, 24, 32, 48, 64, 96) or a --space-* token."));
  }
  return findings;
}

/** The craft findings the last fitcheck_shot stored in the task, in the merged shape. */
export function craftFindings(task) {
  return (task?.fitcheck?.craft?.findings || []).map((f) => F("drip", f.rule, f.severity, undefined, undefined, `${f.size ? `${f.size}: ` : ""}${f.message}`, f.fix));
}

export const ADAPTERS = { shadcn, "react-doctor": reactDoctor, "design.md": designMd };

/** Which linters are present (for the doctor and for hooks that must stay fast): [{ id, label, present, version, skip, install }]. */
export function uiToolStatus(root = projectDir(), adapters = ADAPTERS) {
  return Object.entries(UI_TOOLS).map(([id, t]) => {
    const d = (adapters[id] || ADAPTERS[id]).detect(root);
    const found = t.packages.map((p) => findPackage(root, p));
    const present = adapters[id] ? !!d && !d.skip : found.every(Boolean);
    return { id, label: t.label, present, version: d?.version || found[0]?.version, skip: d?.skip, install: installCommand(id) };
  });
}

/**
 * Run the available linters over `files` (relative to root; the project's UI files). `adapters` replaces or adds
 * linters by id (tests). `only`: a list of source ids. Never throws for a linter: a failing one is a note.
 * A linter's detect() returns null (missing), { skip: reason } (not applicable) or { version, ... } (present).
 */
export async function runUiLint({ root = projectDir(), files = [], config, adapters = {}, only } = {}) {
  const all = { ...ADAPTERS, ...adapters };
  const findings = [];
  const notes = [];
  const tools = [];
  const want = (id) => !only?.length || only.includes(id);
  const off = config?.check?.uilint || {};
  for (const [id, a] of Object.entries(all)) {
    if (!want(id)) continue;
    if (off[id] === false) {
      tools.push({ id, present: false, skipped: "turned off in .drip/config.json" });
      continue;
    }
    let d = null;
    try {
      d = a.detect(root);
    } catch (e) {
      notes.push(`${id}: could not detect (${e.message})`);
    }
    if (!d) {
      tools.push({ id, present: false });
      notes.push(`${UI_TOOLS[id]?.label || id} not installed: skipped (${UI_TOOLS[id] ? installCommand(id) : "install it to enable"})`);
      continue;
    }
    if (d.skip) {
      tools.push({ id, present: true, skipped: d.skip });
      notes.push(`${id}: skipped (${d.skip})`);
      continue;
    }
    tools.push({ id, present: true, version: d.version });
    try {
      const r = await a.run({ root, files, config, found: d.found ?? d, file: d.file });
      findings.push(...(r.findings || []));
      if (r.note) notes.push(r.note);
    } catch (e) {
      notes.push(`${id}: failed (${String(e?.message || e).split("\n")[0]})`);
    }
  }
  if (want("drip")) {
    tools.push({ id: "drip", present: true, version: "token-drift" });
    findings.push(...tokenDrift(root, files));
  }
  let h = "";
  for (const f of files) {
    try {
      h += `${f}:${hashText(fs.readFileSync(path.resolve(root, f), "utf8"))},`;
    } catch {
      /* gone */
    }
  }
  const hash = hashText(`${h}|${tools.map((t) => `${t.id}@${t.version || "-"}${t.skipped ? "!" : ""}`).join(",")}`);
  return { findings, notes, tools, hash };
}

/** Install one linter's packages into ~/.drip/tools (only on consent: drip doctor --fix --yes). */
export function installUiTool(id) {
  const t = UI_TOOLS[id];
  if (!t) return Promise.reject(new Error(`unknown tool ${id}`));
  fs.mkdirSync(toolsDir(), { recursive: true });
  const pj = path.join(toolsDir(), "package.json");
  if (!fs.existsSync(pj)) fs.writeFileSync(pj, JSON.stringify({ name: "drip-tools", private: true }));
  const bin = path.dirname(process.execPath);
  const cli = [path.join(bin, "node_modules", "npm", "bin", "npm-cli.js"), path.join(bin, "..", "lib", "node_modules", "npm", "bin", "npm-cli.js")].find((p) => fs.existsSync(p));
  const file = cli ? process.execPath : process.platform === "win32" ? "npm.cmd" : "npm";
  const args = [...(cli ? [cli] : []), "install", "--prefix", toolsDir(), "--no-audit", "--no-fund", ...t.packages];
  return new Promise((resolve, reject) => {
    execFile(file, args, { timeout: 240000, windowsHide: true, shell: !cli && process.platform === "win32" }, (err, _o, stderr) => (err ? reject(new Error(String(stderr || err.message).trim().split("\n").slice(-2).join(" "))) : resolve()));
  });
}

// ---- installing the linters by themselves ----
// config.uiTools: "auto" (default: drip install, drip_start, drip lint and fitcheck_done install what is missing, in a
// detached background process, into ~/.drip/tools), "ask" (drip_start asks the user once) or "off" (never; set with
// lint_tools({ install: false, never: true }), drip install --no-lint, or "uiTools": "off" in ~/.drip/config.json).
// Never during tests or CI (NODE_TEST_CONTEXT, CI) or with DRIP_NO_AUTO_INSTALL=1.
export const autoInstallBlocked = (env = process.env) => !!(env.NODE_TEST_CONTEXT || env.CI || env.DRIP_NO_AUTO_INSTALL);

/** "auto" mode: start the background install of whatever is missing. Returns the ids started ([] when nothing to do). */
export function autoInstallUiTools(config, root = projectDir()) {
  if ((config?.uiTools || "auto") !== "auto" || autoInstallBlocked()) return [];
  try {
    return startUiToolsInstall(root);
  } catch {
    return [];
  }
}
const globalConfigFile = () => path.join(process.env.DRIP_HOME || homeDripDir, "config.json");
const installLog = () => path.join(toolsDir(), "install.log");
const installLock = () => path.join(toolsDir(), "install.lock");

/** Save the user's answer for every project on this machine. */
export function setUiToolsChoice(fields) {
  const file = globalConfigFile();
  let cfg = {};
  try {
    cfg = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    /* new file */
  }
  Object.assign(cfg, typeof fields === "string" ? { uiTools: fields } : fields);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(cfg, null, 2));
}

/** True while a background install runs (a lock younger than 10 minutes). */
export function uiToolsInstalling() {
  try {
    return Date.now() - fs.statSync(installLock()).mtimeMs < 10 * 60e3;
  } catch {
    return false;
  }
}

/** Install every missing linter in one background npm run (never awaited by a tool call). Returns the ids started. */
/** The linters whose npm packages are on neither the project nor ~/.drip/tools (a machine-wide question, so a tool
 *  this project doesn't use still counts: the next React project needs it). */
export const missingUiTools = (root = projectDir()) => Object.keys(UI_TOOLS).filter((id) => UI_TOOLS[id].packages.some((p) => !findPackage(root, p)));

export function startUiToolsInstall(root = projectDir(), { install } = {}) {
  const missing = missingUiTools(root);
  if (!missing.length || uiToolsInstalling()) return [];
  fs.mkdirSync(toolsDir(), { recursive: true });
  const pj = path.join(toolsDir(), "package.json");
  if (!fs.existsSync(pj)) fs.writeFileSync(pj, JSON.stringify({ name: "drip-tools", private: true }));
  fs.writeFileSync(installLock(), String(process.pid));
  if (install) {
    // Tests: an injected installer, run in this process.
    (async () => {
      for (const id of missing) await install(id).catch(() => {});
    })().finally(() => fs.rmSync(installLock(), { force: true }));
    return missing;
  }
  // A detached node process, so the install outlives this call (the CLI exits right after it; the server may too).
  const bin = path.dirname(process.execPath);
  const cli = [path.join(bin, "node_modules", "npm", "bin", "npm-cli.js"), path.join(bin, "..", "lib", "node_modules", "npm", "bin", "npm-cli.js")].find((p) => fs.existsSync(p)) || "";
  const job = { dir: toolsDir(), cli, log: installLog(), lock: installLock(), packages: [...new Set(missing.flatMap((id) => UI_TOOLS[id].packages))] };
  const code = `const cp=require("child_process"),fs=require("fs");const j=${JSON.stringify(job)};
const log=(s)=>fs.appendFileSync(j.log,new Date().toISOString()+" "+s+String.fromCharCode(10));
const args=["install","--prefix",j.dir,"--no-audit","--no-fund",...j.packages];
log("installing "+j.packages.join(" "));
const r=j.cli?cp.spawnSync(process.execPath,[j.cli,...args],{windowsHide:true,encoding:"utf8"}):cp.spawnSync(process.platform==="win32"?"npm.cmd":"npm",args,{windowsHide:true,encoding:"utf8",shell:process.platform==="win32"});
log(r.status===0?"done":"failed: "+String(r.stderr||r.error||"").trim().split(String.fromCharCode(10)).slice(-3).join(" "));
fs.rmSync(j.lock,{force:true});`;
  // A script file, not -e: a long quoted argument does not survive Windows command-line quoting.
  const script = path.join(toolsDir(), "install.cjs");
  fs.writeFileSync(script, code);
  spawn(process.execPath, [script], { detached: true, stdio: "ignore", windowsHide: true }).unref();
  return missing;
}

/** The drip_start line about the linters: a one-time question, a background install, or "". */
export function uiToolsNote(config, root = projectDir()) {
  const choice = config?.uiTools || "auto";
  if (choice === "off") return "";
  // "Not now" waits a week before asking again.
  if (choice === "ask" && Date.now() - (Date.parse(config?.uiToolsAskedAt || "") || 0) < 7 * 86400e3) return "";
  let missing;
  try {
    missing = missingUiTools(root).map((id) => ({ id, label: UI_TOOLS[id].label }));
  } catch {
    return "";
  }
  if (!missing.length) return "";
  if (choice === "auto") {
    const started = autoInstallUiTools(config, root);
    return started.length ? `UI linters: installing ${started.join(", ")} by themselves in the background (into ${toolsDir()}, about a minute); drip lint and fitcheck_done use them once they are in. Mention it to the user in one line; they can turn it off with lint_tools({ install: false, never: true }).` : "";
  }
  return (
    `ASK THE USER ONCE (in your first question round, one clickable question): "Install Drip's UI linters? ${missing.map((t) => t.label).join(", ")}: about 60 MB in ${toolsDir()}, once for every project, so drip lint and the final check catch shadcn misuse, React problems and DESIGN.md drift." ` +
    `Options "Install (recommended)" / "Not now" / "Never". Then lint_tools({ install: true }) (installs in the background; later tasks install what is missing by themselves) or lint_tools({ install: false }) for "Not now" (asked again in a week), lint_tools({ install: false, never: true }) for "Never". Do not skip the question.`
  );
}
