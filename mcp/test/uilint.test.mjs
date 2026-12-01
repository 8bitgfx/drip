// UI lint (core/uilint.mjs): one merged finding shape from shadcn/lint, react-doctor, @google/design.md and Drip's
// own token drift. The external tools are faked as packages in a temp project's node_modules (no network, nothing
// installed); a project without them skips them with a one-line note.
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";

const home = fs.mkdtempSync(path.join(os.tmpdir(), "drip-uilint-home-"));
process.env.DRIP_HOME = home; // ~/.drip/tools resolves here: no real install can leak in

const { ADAPTERS, UI_TOOLS, craftFindings, installCommand, parseReactDoctor, runUiLint, tokenDrift, uiToolStatus } = await import("../src/core/uilint.mjs");
const { runCheck } = await import("../src/core/check.mjs");
const { doctorFix } = await import("../src/core/doctor.mjs");

const write = (root, rel, text) => {
  fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
  fs.writeFileSync(path.join(root, rel), text);
};
const fresh = (name) => fs.mkdtempSync(path.join(os.tmpdir(), `drip-uilint-${name}-`));
const SHAPE = ["source", "rule", "severity", "file", "line", "message", "fix"];

const COMPONENT = `export function Card() {
  return <div className="p-[13px] text-sm" style={{ color: "#ff0000" }}>Hello</div>;
}
`;
const DESIGN_LOW = `---\nname: Test\ncolors:\n  text: "#777777"\n  background: "#808080"\n---\n# Test\nlow-contrast pair above.\n`;

/** Fake packages: ESLint 9 with a plugin whose rules flag raw colours and arbitrary values; a design.md linter. */
function installFakes(root) {
  write(root, "node_modules/eslint/package.json", JSON.stringify({ name: "eslint", version: "9.1.0", type: "module", exports: { ".": "./index.mjs" } }));
  write(
    root,
    "node_modules/eslint/index.mjs",
    `import fs from "node:fs";
export class ESLint {
  constructor(opts) { this.opts = opts; }
  async lintFiles(files) {
    const ruleIds = Object.keys(this.opts.overrideConfig[0].rules);
    return files.map((f) => {
      const lines = fs.readFileSync(f, "utf8").split("\\n");
      const messages = [];
      lines.forEach((l, i) => {
        if (/#[0-9a-f]{6}/i.test(l) && ruleIds.includes("shadcn/no-raw-colors")) messages.push({ ruleId: "shadcn/no-raw-colors", severity: 2, line: i + 1, message: "Raw colour #ff0000" });
        if (/\\[\\d+px\\]/.test(l) && ruleIds.includes("shadcn/no-arbitrary-values")) messages.push({ ruleId: "shadcn/no-arbitrary-values", severity: 1, line: i + 1, message: "Arbitrary value p-[13px]" });
      });
      return { filePath: f, messages };
    });
  }
}
export default { ESLint };
`,
  );
  write(root, "node_modules/@shadcn/lint/package.json", JSON.stringify({ name: "@shadcn/lint", version: "0.2.0", type: "module", main: "index.mjs" }));
  write(root, "node_modules/@shadcn/lint/index.mjs", `export default { rules: { "no-raw-colors": {}, "no-arbitrary-values": {}, "no-inline-styles": {}, "no-restyle": {}, "no-unknown-classes": {}, "require-static-classes": {} } };\n`);
  write(root, "node_modules/@google/design.md/package.json", JSON.stringify({ name: "@google/design.md", version: "1.0.3", type: "module", exports: { "./linter": { import: "./linter.mjs" } } }));
  write(
    root,
    "node_modules/@google/design.md/linter.mjs",
    `export function lint(md) {
  const findings = md.includes("low-contrast") ? [{ severity: "error", rule: "contrast-ratio", message: "text #777777 on #808080 is 1.2:1 (needs 4.5:1)", line: 3 }, { severity: "warning", rule: "orphaned-tokens", message: "token unused" }] : [];
  return { findings, summary: { errors: findings.filter((f) => f.severity === "error").length } };
}
`,
  );
}

test("tokenDrift: raw hex in a component, radii, families, sizes, spacing; tokens files are exempt", () => {
  const root = fresh("drift");
  write(root, "src/Card.tsx", `const a = <div style={{ color: "#ff0000", background: "#00ff00" }} />;\nconst icon = <svg><path fill="#123456" /></svg>;\n`);
  write(root, "src/theme.css", `:root { --brand: #112233; --r: 8px; }\n.x { color: var(--brand); border-radius: 8px; font-family: "Fraunces", serif; font-size: 18px; padding: 16px; }\n`);
  write(root, "src/app.css", `.a { border-radius: 4px; font-family: Inter; font-size: 15px; padding: 13px 7px; margin: 9px; gap: 5px; }\n.b { border-radius: 20px; font-family: "DM Mono"; color: #abcdef; }\n`);
  const f = tokenDrift(root, ["src/Card.tsx", "src/theme.css", "src/app.css"]);
  const by = (rule) => f.filter((x) => x.rule === rule);
  const hex = by("drip/raw-hex");
  assert.deepEqual(hex.map((x) => x.file).sort(), ["src/Card.tsx", "src/app.css"], "the tokens file's own hex and the svg markup do not count");
  assert.match(hex.find((x) => x.file === "src/Card.tsx").message, /2 raw hex/);
  assert.equal(by("drip/radius-values").length, 1);
  assert.match(by("drip/radius-values")[0].message, /3 different/);
  assert.match(by("drip/font-families")[0].message, /3 font families/);
  assert.match(by("drip/font-size-off-roles")[0].message, /15px/);
  assert.match(by("drip/spacing-off-scale")[0].message, /13px/);
  for (const x of f) for (const k of SHAPE) assert.ok(k in x, `${x.rule} has ${k}`);
  assert.ok(f.every((x) => x.source === "drip"));
});

test("a React project with the tools installed: one merged list in one shape", async () => {
  const root = fresh("react");
  write(root, "package.json", JSON.stringify({ name: "app", dependencies: { react: "^19.0.0" } }));
  write(root, "src/Card.tsx", COMPONENT);
  write(root, "DESIGN.md", DESIGN_LOW);
  installFakes(root);
  const r = await runUiLint({ root, files: ["src/Card.tsx"] });
  const sources = [...new Set(r.findings.map((f) => f.source))].sort();
  assert.deepEqual(sources, ["design.md", "drip", "shadcn"]);
  for (const f of r.findings) {
    for (const k of SHAPE) assert.ok(k in f, `${f.source}/${f.rule} has ${k}`);
    assert.ok(["error", "warn", "info"].includes(f.severity));
    assert.ok(f.message && f.fix, `${f.rule} has a message and a fix`);
  }
  const rule = (id) => r.findings.find((f) => f.rule === id);
  assert.equal(rule("shadcn/no-raw-colors").severity, "error");
  assert.equal(rule("shadcn/no-raw-colors").file, "src/Card.tsx");
  assert.equal(rule("shadcn/no-raw-colors").line, 2);
  assert.equal(rule("shadcn/no-arbitrary-values").severity, "warn");
  assert.equal(rule("design.md/contrast-ratio").severity, "error");
  assert.equal(rule("design.md/contrast-ratio").file, "DESIGN.md");
  assert.equal(rule("design.md/orphaned-tokens").severity, "warn");
  assert.ok(rule("drip/raw-hex"));
  // react-doctor is a React-project tool and is not installed here: a one-line note, never an install
  assert.ok(r.notes.some((n) => /react-doctor.*not installed.*npm install/.test(n)), r.notes.join("\n"));
  assert.ok(!fs.existsSync(path.join(root, "node_modules", "react-doctor")), "nothing was installed");
  assert.deepEqual(r.tools.filter((t) => t.present).map((t) => t.id).sort(), ["design.md", "drip", "shadcn"]);
  assert.match(r.tools.find((t) => t.id === "shadcn").version, /0\.2\.0.*eslint 9\.1\.0/);
  // the receipt hash moves with the files and the tool versions
  const again = await runUiLint({ root, files: ["src/Card.tsx"] });
  assert.equal(again.hash, r.hash);
  write(root, "src/Card.tsx", `${COMPONENT}\n`);
  assert.notEqual((await runUiLint({ root, files: ["src/Card.tsx"] })).hash, r.hash);
});

test("a non-React project: react-doctor is skipped, absent tools are one-line notes", async () => {
  const root = fresh("plain");
  write(root, "package.json", JSON.stringify({ name: "site" }));
  write(root, "index.html", `<!doctype html><style>h1 { color: #ff0000; }</style><h1>Hi</h1>`);
  const r = await runUiLint({ root, files: ["index.html"] });
  assert.ok(r.notes.some((n) => /react-doctor: skipped \(not a React project/.test(n)), r.notes.join("\n"));
  assert.ok(r.notes.some((n) => /@shadcn\/lint.*not installed/.test(n)));
  assert.ok(r.notes.some((n) => /design\.md: skipped \(no DESIGN\.md/.test(n)));
  assert.ok(r.notes.every((n) => !n.includes("\n")), "one line each");
  assert.ok(r.findings.every((f) => f.source === "drip"));
  assert.deepEqual(r.tools.find((t) => t.id === "react-doctor"), { id: "react-doctor", present: true, skipped: "not a React project (no react dependency)" });
  // only: runs just the named sources
  const only = await runUiLint({ root, files: ["index.html"], only: ["drip"] });
  assert.deepEqual(only.tools.map((t) => t.id), ["drip"]);
});

test("adapters can be injected and a failing linter is a note, not a crash", async () => {
  const root = fresh("inject");
  write(root, "package.json", JSON.stringify({ name: "app", dependencies: { react: "^19" } }));
  write(root, "src/a.tsx", "export const A = () => <b />;\n");
  const mock = { detect: () => ({ version: "9.9.9" }), run: async () => ({ findings: [{ source: "react-doctor", rule: "react/no-array-index-key", severity: "warn", file: "src/a.tsx", line: 1, message: "index key", fix: "use an id" }] }) };
  const boom = { detect: () => ({ version: "1" }), run: async () => { throw new Error("kaboom\nsecond line"); } };
  const r = await runUiLint({ root, files: ["src/a.tsx"], adapters: { "react-doctor": mock, shadcn: boom } });
  assert.ok(r.findings.some((f) => f.rule === "react/no-array-index-key"));
  assert.ok(r.notes.includes("shadcn: failed (kaboom)"));
  const off = await runUiLint({ root, files: [], config: { check: { uilint: { shadcn: false } } } });
  assert.deepEqual(off.tools.find((t) => t.id === "shadcn"), { id: "shadcn", present: false, skipped: "turned off in .drip/config.json" });
});

test("parseReactDoctor: locations, rules and messages; an unknown format is reported raw (40 lines at most)", () => {
  const out = [
    "\x1b[31m✗\x1b[0m react/no-array-index-key  Do not use the array index as a key",
    "    src/components/List.tsx:14:7",
    "  ⚠ src/App.tsx:3 react/no-unused-state: state is never read",
    "Score: 82 / 100",
  ].join("\n");
  const f = parseReactDoctor(out, "/p");
  assert.equal(f.length, 2);
  assert.equal(f[0].file, "src/components/List.tsx");
  assert.equal(f[0].line, 14);
  assert.equal(f[0].rule, "react/no-array-index-key");
  assert.equal(f[1].rule, "react/no-unused-state");
  assert.match(f[1].message, /state is never read/);
  for (const x of f) for (const k of SHAPE) assert.ok(k in x);
  const raw = parseReactDoctor(Array.from({ length: 80 }, (_, i) => `line ${i} of a new format`).join("\n"), "/p");
  assert.equal(raw.length, 1);
  assert.equal(raw[0].rule, "react-doctor/raw");
  assert.ok(raw[0].message.split("\n").length <= 41);
  assert.deepEqual(parseReactDoctor("", "/p"), []);
});

test("drip_check runs uilint as a check and merges the craft findings the last fitcheck_shot stored", async () => {
  const root = fresh("check");
  write(root, "package.json", JSON.stringify({ name: "app", scripts: {} }));
  write(root, "src/Card.tsx", COMPONENT);
  const cfg = { check: { dryLint: { enabled: false } } };
  const a = await runCheck({ project: root, full: true, only: ["uilint"], config: cfg });
  const c = a.checks.find((x) => x.name === "uilint");
  assert.ok(c, "a check named uilint");
  assert.ok(["pass", "warn", "fail"].includes(c.status));
  assert.ok(c.findings.some((f) => f.rule === "drip/raw-hex"));
  for (const f of c.findings) for (const k of ["source", "rule", "severity", "message", "fix"]) assert.ok(k in f, `${f.rule} has ${k}`);
  const b = await runCheck({ project: root, only: ["uilint"], config: cfg });
  assert.equal(b.checks.find((x) => x.name === "uilint").reused, true, "unchanged inputs: the receipt is reused");
  // craft findings read from the task's state
  const f = craftFindings({ fitcheck: { craft: { findings: [{ rule: "craft/concentric", severity: "warn", message: "radius 16 inside 16", fix: "outer minus padding", size: "desktop" }] } } });
  assert.deepEqual(f, [{ source: "drip", rule: "craft/concentric", severity: "warn", file: undefined, line: undefined, message: "desktop: radius 16 inside 16", fix: "outer minus padding" }]);
  assert.deepEqual(craftFindings(null), []);
});

test("the doctor lists each linter with its install command; --fix installs them only on request", async () => {
  const status = uiToolStatus(fresh("doctor"));
  assert.deepEqual(status.map((s) => s.id).sort(), Object.keys(UI_TOOLS).sort());
  for (const s of status) {
    assert.equal(s.present, false);
    assert.match(s.install, /^npm install --prefix ".*tools" /);
    assert.equal(s.install, installCommand(s.id));
  }
  assert.match(installCommand("shadcn"), /@shadcn\/lint eslint$/);
  assert.match(installCommand("design.md"), /@google\/design\.md$/);
  const calls = [];
  const installers = { vendor: async () => {}, mockstudio: async () => ({ ok: true }), uilint: async (id) => calls.push(id) };
  const plain = await doctorFix({ confirm: true, chrome: "/c", installers });
  assert.deepEqual(calls, [], "no ask for the UI linters, no install");
  assert.ok(plain.manual.some((m) => /@shadcn\/lint/.test(m) && /npm install/.test(m)));
  const asked = await doctorFix({ confirm: true, chrome: "/c", installers, uilint: true });
  assert.equal(asked.ok, true);
  assert.deepEqual(calls.sort(), ["design.md", "react-doctor", "shadcn"]);
  const dry = await doctorFix({ chrome: "/c", installers, uilint: true });
  assert.ok(dry.todo.some((t) => /react-doctor/.test(t)));
  assert.equal(calls.length, 3, "a dry run installs nothing");
  assert.ok(ADAPTERS.shadcn && ADAPTERS["react-doctor"] && ADAPTERS["design.md"]);
});
