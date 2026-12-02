// What the user hands Drip: skills and repos to install for real (skill_adopt), the optional UI linters (lint_tools),
// and brand design systems to follow as a Muse (muse_system, from VoltAgent/awesome-design-md, MIT).
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { adopt, adoptedIndex, currentHost, HOST_SKILL_DIRS, readAdopted } from "../../core/adopt.mjs";
import { get } from "../../core/http.mjs";
import { dataDir, projectDir, projectDripDir } from "../../core/paths.mjs";
import { safe, text } from "../../core/result.mjs";
import { loadState, updateState } from "../../core/state.mjs";
import { setUiToolsChoice, startUiToolsInstall, toolsDir, uiToolStatus, uiToolsInstalling } from "../../core/uilint.mjs";

/** content/data/design-md.json: { ref, brands: [{ id, name, group, line }] }. */
export function designMdIndex() {
  try {
    return JSON.parse(fs.readFileSync(path.join(dataDir, "design-md.json"), "utf8"));
  } catch {
    return { brands: [] };
  }
}

const norm = (s) => String(s || "").toLowerCase().replace(/^design-md:/, "").replace(/[^a-z0-9]+/g, "");
export const findBrand = (idx, name) => (idx.brands || []).find((b) => norm(b.id) === norm(name) || norm(b.name) === norm(name)) || null;

/** The parts of a DESIGN.md a Muse study needs: the description, colour and type tokens, and the philosophy sections. */
export function designMdDigest(md, max = 9000) {
  const fm = md.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const head = fm ? fm[1] : "";
  const desc = (head.match(/^description:\s*(.*)$/m) || [])[1] || "";
  const colors = (head.match(/^colors:\r?\n((?: {2}.*\r?\n)+)/m) || [])[1] || "";
  const fonts = [...new Set([...head.matchAll(/fontFamily:\s*"?([^"\n]+)"?/g)].map((m) => m[1].split(",")[0].replace(/'/g, "").trim()))];
  const body = fm ? md.slice(fm[0].length) : md;
  const want = /^(overview|principles|whitespace philosophy|spacing system|signature components|decorative depth|do|don't|do's and don'ts|photography geometry|motion|voice|imagery|iconography)/i;
  const sections = [];
  for (const part of body.split(/\n(?=#{2,3} )/)) {
    const h = part.match(/^#{2,3} (.+)/);
    if (h && want.test(h[1].trim())) sections.push(part.trim());
  }
  const out = [desc && `**In one line:** ${desc}`, fonts.length && `**Type:** ${fonts.join(", ")}`, colors && `**Colour tokens:**\n${colors.trimEnd().split("\n").slice(0, 16).join("\n")}`, ...sections].filter(Boolean).join("\n\n");
  return out.length > max ? `${out.slice(0, max)}\n…(cut: muse_system({ brand, full: true }) for the whole file)` : out;
}

export function register(server) {
  server.registerTool(
    "skill_adopt",
    {
      title: "Install a skill, plugin or rules repo the user sent",
      description:
        "When the user sends a link to a skill, a plugin or a design-rules repo (github.com/owner/repo, owner/repo, a tree/blob link, a raw SKILL.md, or a skills directory page such as skills.sh, ui-skills.com, skills.<site>), INSTALL it with this tool: never just read the README and say it's done. " +
        "It downloads the skill folders (SKILL.md, references, scripts: copied, never run), installs them in this IDE's skills folder (Claude Code .claude/skills, Antigravity/Codex .agents/skills, Gemini .gemini/skills, Cursor .cursor/skills, OpenCode .opencode/skills), keeps the licence, and ports a repo without a SKILL.md into one. A Claude Code plugin with agents, hooks or MCP servers is also enabled in .claude/settings.json. " +
        "Then USE it: drip_guide adopted/<name> reads it in (and the files it points to: adopted/<name>/<file>), and the task can't finish until you've said how you applied it (fitcheck_done or drip_end: adopted: [{ name, how }]).",
      inputSchema: {
        url: z.string().describe("What the user sent: a link or owner/repo"),
        skill: z.string().optional().describe("Only this skill from a repo with many"),
        replace: z.boolean().optional().describe("Overwrite a skill folder of the same name from another source"),
      },
    },
    safe(async ({ url, skill, replace }) => {
      const r = await adopt(url, { skill, replace });
      if (!r.installed.length) return text(`Nothing installed from ${r.source}.\n${r.notes.join("\n")}`, true);
      const { task } = loadState();
      if (task)
        updateState((st) => {
          if (!st.task) return;
          st.task.adopted = st.task.adopted || [];
          for (const k of r.installed) if (!st.task.adopted.some((a) => a.name === k.name)) st.task.adopted.push({ name: k.name, source: r.source, at: new Date().toISOString() });
        });
      const lines = r.installed.map((k) => `- ${k.name} → ${k.dir}/ (${k.files.length} files${k.license ? `, licence ${k.license} kept` : ""})${k.description ? `: ${k.description.slice(0, 140)}` : ""}`);
      return text(
        `Installed from ${r.source} for ${r.host}:\n${lines.join("\n")}\n${r.notes.length ? `${r.notes.join("\n")}\n` : ""}` +
          `\nNOW USE IT, in this turn: drip_guide adopted/${r.installed[0].name} reads the skill in; read the files it points to the same way and do what it says on the user's request. ` +
          (task ? `This task can't finish until you've said how each one was applied (fitcheck_done or drip_end with adopted: [{ name, how }]).` : `Tell the user it is installed (where) and show it working on their request; don't summarise the README instead.`) +
          (r.host === "claude-code" ? ` It also loads as a normal skill in new Claude Code sessions here.` : ""),
      );
    }),
  );

  server.registerTool(
    "lint_tools",
    {
      title: "Install or decline the optional UI linters",
      description: "The UI linters (shadcn/lint, react-doctor, @google/design.md) install by themselves in the background (into ~/.drip/tools). No arguments: what is installed and whether an install is running. install: true installs what's missing now; install: false, never: true turns the auto-install off for this machine (the user's call only).",
      inputSchema: { install: z.boolean().optional(), never: z.boolean().optional() },
    },
    safe(async ({ install, never } = {}) => {
      if (install === true) {
        setUiToolsChoice({ uiTools: "auto" });
        const started = startUiToolsInstall(projectDir());
        return text(started.length ? `Installing ${started.join(", ")} in the background into ${toolsDir()} (a minute or two; log: install.log there). Later tasks install anything missing by themselves.` : uiToolsInstalling() ? "An install is already running." : "Every UI linter is already installed.");
      }
      if (install === false) {
        setUiToolsChoice(never ? { uiTools: "off" } : { uiTools: "ask", uiToolsAskedAt: new Date().toISOString() });
        return text(never ? "Drip won't ask again (uiTools: \"off\" in ~/.drip/config.json). drip lint still runs Drip's own rules." : "Asked again in a week. drip lint still runs Drip's own rules.");
      }
      const st = uiToolStatus(projectDir());
      return text(`${st.map((t) => `- ${t.label}: ${t.present ? `installed ${t.version || ""}` : t.skip ? `not used here (${t.skip})` : "missing"}`).join("\n")}${uiToolsInstalling() ? "\nAn install is running." : ""}`);
    }),
  );

  server.registerTool(
    "muse_system",
    {
      title: "Read a brand's design system to follow as a Muse",
      description:
        "Brand design systems as DESIGN.md files (VoltAgent/awesome-design-md, MIT): Stripe, Linear, Apple, Vercel, Ferrari, Nintendo 2001, Spotify, Notion and 75 more. No brand: the list by group. With brand: its digest (one line, type, colour tokens, the philosophy, signature components, do's and don'ts), saved to .drip/refs/design-md/<id>.md; full: true returns the whole file. " +
        "A brand read here can be the Book's Muse (drip_book muse: \"design-md:<id>\") and counts as a studied reference. Follow its PRINCIPLES (how it spends space, scale, weight and restraint); never ship its tokens, fonts or signature as-is: that is a clone, and the swap test fails.",
      inputSchema: { brand: z.string().optional(), full: z.boolean().optional(), group: z.string().optional().describe("List only this group, e.g. 'Fintech'") },
    },
    safe(async ({ brand, full, group } = {}) => {
      const idx = designMdIndex();
      if (!brand) {
        const groups = new Map();
        for (const b of idx.brands) if (!group || b.group.toLowerCase().includes(group.toLowerCase())) groups.set(b.group, [...(groups.get(b.group) || []), b]);
        return text(`Brand systems (${idx.brands.length}, from ${idx.source}, MIT):\n${[...groups].map(([g, bs]) => `${g}:\n${bs.map((b) => `- ${b.id}: ${b.line}`).join("\n")}`).join("\n")}\nmuse_system({ brand: "<id>" }) reads one.`);
      }
      const b = findBrand(idx, brand);
      if (!b) return text(`No brand "${brand}". muse_system() lists them.`, true);
      const md = (await get(`https://raw.githubusercontent.com/VoltAgent/awesome-design-md/${idx.ref || "main"}/design-md/${b.id}/DESIGN.md`, { ttlMs: 30 * 86400e3 })).body;
      const dir = path.join(projectDripDir(), "refs", "design-md");
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, `${b.id}.md`), `<!-- ${b.name} design system analysis, from ${idx.url} (MIT, (c) VoltAgent) -->\n${md}`);
      updateState((st) => {
        if (!st.task) return;
        st.task.museSystems = st.task.museSystems || [];
        if (!st.task.museSystems.some((s) => s.id === b.id)) st.task.museSystems.push({ id: b.id, name: b.name, at: new Date().toISOString() });
      });
      return text(
        `=================== MUSE SYSTEM: ${b.name} (${b.group}) ===================\n${full ? md : designMdDigest(md)}\n\n---\n` +
          `Saved to .drip/refs/design-md/${b.id}.md (MIT, VoltAgent/awesome-design-md). As the Muse: drip_book({ muse: "design-md:${b.id}", references: ["design-md:${b.id}", ...] }). Take how it decides (space, scale, weight, what it leaves out); refuse its exact palette, fonts and signature component, and put one of them in the Book's refuse list.`,
      );
    }),
  );
}

/** For drip_guide: "adopted" lists them, "adopted/<name>" reads SKILL.md, "adopted/<name>/<file>" one of its files. */
export function adoptedGuide(topic) {
  const rest = topic.replace(/^adopted\/?/, "");
  const idx = adoptedIndex();
  if (!rest) {
    const all = Object.values(idx);
    return all.length ? `Skills installed with skill_adopt in this project:\n${all.map((k) => `- ${k.name} (${k.source}, ${k.dir}): ${k.description.slice(0, 120)}`).join("\n")}` : "No skills adopted here yet: skill_adopt({ url }) installs one the user sent.";
  }
  const [name, ...file] = rest.split("/");
  const r = readAdopted(name, file.join("/") || "SKILL.md");
  if (!r) return null;
  if (!r.body) return `No file "${file.join("/")}" in ${name}. Its files: ${r.rec.files.join(", ")}`;
  return { name, body: `${r.body}\n\n---\nFiles in this skill (read with drip_guide adopted/${name}/<file>): ${r.rec.files.join(", ")}\nSource: ${r.rec.url}${r.rec.license ? ` (${r.rec.license})` : ""}. Apply it to the user's request now.` };
}

export { HOST_SKILL_DIRS, currentHost };
