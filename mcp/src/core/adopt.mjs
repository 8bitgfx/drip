// Adopt what the user sends: a skill, a plugin or a rules repo becomes a real install for this agent's IDE (its
// skills folder) and a Drip-readable copy, then the task has to USE it: drip_guide adopted/<name> marks it read and
// the finish (fitcheck_done, drip_end) asks how it was applied. Reading a README and saying "done" never counts.
//   sources: owner/repo, github.com/o/r[/tree/<ref>/<path>], a raw SKILL.md link, or a skills directory page
//            (skills.sh-style "npx skills add <repo> --skill <name>" or the GitHub link on it).
// Files are copied, never run: scripts in a skill stay for the agent to run when the skill says so.
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { get } from "./http.mjs";
import { projectDir, projectDripDir } from "./paths.mjs";
import { slug } from "./util.mjs";

/** Where each host loads project skills from (Claude Desktop and ChatGPT have none: the Drip copy is what they use). */
export const HOST_SKILL_DIRS = {
  "claude-code": ".claude/skills",
  antigravity: ".agents/skills",
  codex: ".agents/skills",
  opencode: ".opencode/skills",
  gemini: ".gemini/skills",
  cursor: ".cursor/skills",
};
export const currentHost = (env = process.env) => String(env.DRIP_HOST || "").toLowerCase() || "claude-code";

// The whole skill folder is installed (references, scripts, assets, libraries): a partial copy is a skim.
const MAX_FILE = 25 * 1024 * 1024;
const MAX_TOTAL = 200 * 1024 * 1024;
const PORT_MAX = 300 * 1024; // a ported README/doc file

/** Parse what the user sent into { owner, repo, ref, path, skill } or { page }. */
export function parseSource(input, skill) {
  const s = String(input || "").trim().replace(/\.git$/, "");
  const short = s.match(/^([\w.-]+)\/([\w.-]+)$/);
  if (short) return { owner: short[1], repo: short[2], ref: "HEAD", path: "", skill };
  let u;
  try {
    u = new URL(s);
  } catch {
    throw new Error(`Not a link or owner/repo: "${s}".`);
  }
  const parts = u.pathname.split("/").filter(Boolean);
  if (u.host === "github.com" && parts.length >= 2) {
    const [owner, repo, kind, ref, ...rest] = parts;
    if (["tree", "blob"].includes(kind) && ref) {
      let p = rest.join("/");
      if (/(^|\/)SKILL\.md$/i.test(p)) p = path.posix.dirname(p);
      return { owner, repo: repo.replace(/\.git$/, ""), ref, path: p === "." ? "" : p, skill };
    }
    return { owner, repo: repo.replace(/\.git$/, ""), ref: "HEAD", path: "", skill };
  }
  if (u.host === "raw.githubusercontent.com" && parts.length >= 3) {
    const [owner, repo, ref, ...rest] = parts;
    let p = rest.join("/");
    if (/\.md$/i.test(p)) p = path.posix.dirname(p);
    return { owner, repo, ref, path: p === "." ? "" : p, skill };
  }
  return { page: u.href, skill };
}

/** From a skills directory page: the repo and skill it installs. null when the page names none. */
export function sourceFromPage(html, skill) {
  const cmd = String(html).match(/skills\s+add\s+([^\s"'<&]+)(?:\s+--skill\s+([\w.-]+))?/);
  if (cmd) return { ...parseSource(cmd[1], skill || cmd[2]), skill: skill || cmd[2] };
  const links = [...String(html).matchAll(/https?:\/\/github\.com\/([\w.-]+)\/([\w.-]+)/g)].filter((m) => !["sponsors", "orgs", "features", "about", "login", "topics"].includes(m[1]));
  return links.length ? parseSource(`${links[0][1]}/${links[0][2]}`, skill) : null;
}

/** Files of a .tar.gz (GitHub's codeload archive) as a Map of repo-relative path -> Buffer (the top folder stripped). */
export function untar(gz) {
  const buf = zlib.gunzipSync(gz);
  const files = new Map();
  let off = 0;
  let longName = null;
  const cstr = (b) => {
    const s = b.toString("utf8");
    const z = s.indexOf(String.fromCharCode(0));
    return z < 0 ? s : s.slice(0, z);
  };
  const str = (a, b) => cstr(buf.subarray(a, b));
  while (off + 512 <= buf.length) {
    const head = buf.subarray(off, off + 512);
    if (head.every((b) => b === 0)) break;
    let name = str(off, off + 100);
    const prefix = str(off + 345, off + 500);
    const size = parseInt(str(off + 124, off + 136).trim() || "0", 8) || 0;
    const type = buf[off + 156] ? String.fromCharCode(buf[off + 156]) : "0";
    const body = buf.subarray(off + 512, off + 512 + size);
    off += 512 + Math.ceil(size / 512) * 512;
    if (type === "x") {
      const m = body.toString("utf8").match(/\d+ path=([^\n]*)\n/);
      if (m) longName = m[1];
      continue;
    }
    if (type === "L") {
      longName = cstr(body);
      continue;
    }
    if (type === "g") continue;
    if (longName) {
      name = longName;
      longName = null;
    } else if (prefix) name = `${prefix}/${name}`;
    if (type !== "0") continue;
    const rel = name.split("/").slice(1).join("/");
    if (rel) files.set(rel, Buffer.from(body));
  }
  return files;
}

const defaultFetch = {
  /** The whole repository at a ref, in one request. */
  archive: async (src) => untar((await get(`https://codeload.github.com/${src.owner}/${src.repo}/tar.gz/${src.ref && src.ref !== "HEAD" ? src.ref : (await defaultFetch.json(`https://api.github.com/repos/${src.owner}/${src.repo}`)).default_branch}`, { as: "buffer", ttlMs: 10 * 60e3, timeoutMs: 120000, headers: { "User-Agent": "drip-adopt" } })).body),
  text: async (url) => (await get(url, { ttlMs: 10 * 60e3, headers: { "User-Agent": "drip-adopt" } })).body,
  json: async (url) => JSON.parse((await get(url, { ttlMs: 10 * 60e3, headers: { "User-Agent": "drip-adopt", Accept: "application/vnd.github+json" } })).body),
};

function frontmatter(text) {
  const m = String(text).match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const out = {};
  if (m) for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([\w-]+):\s*(.*)$/);
    if (kv) out[kv[1]] = kv[2].replace(/^["']|["']$/g, "").trim();
  }
  return out;
}

/** What the repo holds: { skills: [{ dir, name }], plugin, marketplace, extras, files, license }. */
export async function inspectRepo(src, { fetch = defaultFetch } = {}) {
  const tree = await fetch.json(`https://api.github.com/repos/${src.owner}/${src.repo}/git/trees/${src.ref || "HEAD"}?recursive=1`);
  const blobs = (tree.tree || []).filter((t) => t.type === "blob");
  const under = (p) => !src.path || p === src.path || p.startsWith(`${src.path}/`);
  let skills = blobs.filter((b) => /(^|\/)SKILL\.md$/i.test(b.path) && under(b.path)).map((b) => ({ dir: path.posix.dirname(b.path) === "." ? "" : path.posix.dirname(b.path), name: path.posix.basename(path.posix.dirname(b.path)) }));
  if (src.skill) skills = skills.filter((k) => k.name === src.skill || k.dir.endsWith(`/${src.skill}`));
  const has = (p) => blobs.some((b) => b.path === p);
  const license = blobs.find((b) => /^(LICEN[CS]E|COPYING)(\.\w+)?$/i.test(b.path));
  const extras = ["agents", "hooks", "commands"].filter((d) => blobs.some((b) => b.path.startsWith(`${d}/`)));
  if (has(".mcp.json")) extras.push("mcp servers");
  const notices = blobs.filter((b) => /^(TRADEMARKS?|NOTICE)(\.\w+)?$/i.test(b.path)).map((b) => b.path);
  return { skills, plugin: has(".claude-plugin/plugin.json"), marketplace: has(".claude-plugin/marketplace.json"), extras, blobs, license: license?.path, notices, truncated: !!tree.truncated };
}

const raw = (src, p) => `https://raw.githubusercontent.com/${src.owner}/${src.repo}/${src.ref || "HEAD"}/${p.split("/").map(encodeURIComponent).join("/")}`;

/** Download the files of one skill folder: [{ rel, text }]. */
async function downloadDir(src, repo, dir, fetch) {
  const files = [];
  let total = 0;
  for (const b of repo.blobs) {
    if (dir && !b.path.startsWith(`${dir}/`)) continue;
    if ((b.size || 0) > MAX_FILE || /(^|\/)(node_modules|\.git)\//.test(b.path)) continue;
    if ((total += b.size || 0) > MAX_TOTAL) throw new Error(`${src.owner}/${src.repo} is over ${MAX_TOTAL / 1048576} MB in ${dir || "the repo"}: pass skill: "<name>" for one skill.`);
    const body = repo.archive?.get(b.path) ?? Buffer.from(await fetch.text(raw(src, b.path)));
    files.push({ rel: dir ? b.path.slice(dir.length + 1) : b.path, text: body });
  }
  return files;
}

/** A rules repo with no SKILL.md: a skill that wraps its README and docs, so the agent can load it like one. */
async function portRepo(src, repo, fetch) {
  const md = repo.blobs.filter((b) => /\.(md|mdx|txt)$/i.test(b.path) && !/(^|\/)(CHANGELOG|CODE_OF_CONDUCT|CONTRIBUTING|SECURITY)\b/i.test(b.path) && (b.size || 0) <= PORT_MAX).slice(0, 24);
  if (!md.length) return null;
  const files = [];
  for (const b of md) files.push({ rel: `reference/${b.path}`, text: await fetch.text(raw(src, b.path)) });
  const readme = files.find((f) => /readme/i.test(f.rel))?.text || files[0].text;
  const para = readme.replace(/^---[\s\S]*?---/, "").split(/\n\s*\n/).map((p) => p.replace(/[#>*_`[\]]/g, "").trim()).find((p) => p.length > 40 && !/^!|^<|badge/i.test(p)) || `Rules and guidance from ${src.owner}/${src.repo}.`;
  const name = slug(src.repo);
  const body = `---\nname: ${name}\ndescription: ${JSON.stringify(para.replace(/\s+/g, " ").slice(0, 300))}\n---\n\n# ${src.owner}/${src.repo}\n\nPorted by Drip from https://github.com/${src.owner}/${src.repo} (it has no SKILL.md). Read the files below before using it; apply what they say, don't summarise them.\n\n${files.map((f) => `- ${f.rel}`).join("\n")}\n`;
  return { name, files: [{ rel: "SKILL.md", text: body }, ...files], ported: true };
}

const indexFile = (cwd) => path.join(projectDripDir(cwd), "adopted.json");
export function adoptedIndex(cwd) {
  try {
    return JSON.parse(fs.readFileSync(indexFile(cwd), "utf8"));
  } catch {
    return {};
  }
}

/** Claude Code: register a plugin repo's marketplace and enable its plugins in the project's .claude/settings.json. */
async function enableClaudePlugin(src, root, fetch) {
  const mk = JSON.parse(await fetch.text(raw(src, ".claude-plugin/marketplace.json")));
  const file = path.join(root, ".claude", "settings.json");
  let cfg = {};
  try {
    cfg = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    /* new file */
  }
  cfg.extraKnownMarketplaces = { ...(cfg.extraKnownMarketplaces || {}), [mk.name]: { source: { source: "github", repo: `${src.owner}/${src.repo}` } } };
  const ids = (mk.plugins || []).map((p) => `${p.name}@${mk.name}`);
  cfg.enabledPlugins = { ...(cfg.enabledPlugins || {}), ...Object.fromEntries(ids.map((i) => [i, true])) };
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(cfg, null, 2) + "\n");
  return { market: mk.name, ids, file };
}

/**
 * Install what `input` points at. Returns { installed: [{ name, description, dir, files, ported }], plugin?, host, notes }.
 * Every skill lands in the host's skills folder (or .drip/adopted/ on hosts without one) and in .drip/adopted.json.
 */
export async function adopt(input, { skill, replace = false, host = currentHost(), cwd, fetch = defaultFetch } = {}) {
  const root = projectDir(cwd);
  let src = parseSource(input, skill);
  if (src.page) {
    const found = sourceFromPage(await fetch.text(src.page), skill);
    if (!found) throw new Error(`${src.page} names no GitHub repo or "skills add" command. Send the repo link, or paste the SKILL.md.`);
    src = found;
  }
  const repo = await inspectRepo(src, { fetch });
  const notes = [];
  let packages = [];
  // One archive download for the whole repo; the file-by-file fetch is only the fallback.
  if (repo.skills.length && fetch.archive) repo.archive = await fetch.archive(src).catch(() => null);
  for (const k of repo.skills.slice(0, 40)) packages.push({ name: k.name || slug(src.repo), files: await downloadDir(src, repo, k.dir, fetch) });
  if (!packages.length) {
    if (src.skill) throw new Error(`No skill "${src.skill}" in ${src.owner}/${src.repo}. Skills there: ${(await inspectRepo({ ...src, skill: undefined }, { fetch })).skills.map((k) => k.name).join(", ") || "none"}.`);
    const port = await portRepo(src, repo, fetch);
    if (!port) throw new Error(`${src.owner}/${src.repo} has no SKILL.md and no docs to port.`);
    packages = [port];
    notes.push("No SKILL.md in the repo: Drip ported its README and docs into a skill.");
  }
  const designMds = repo.blobs.filter((b) => /(^|\/)DESIGN\.md$/i.test(b.path)).length;
  if (designMds >= 5)
    notes.push(
      /^voltagent\/awesome-design-md$/i.test(`${src.owner}/${src.repo}`)
        ? `This is the DESIGN.md collection muse_system already reads (all ${designMds} brands): use muse_system({ brand }) to follow one as the Muse.`
        : `It holds ${designMds} DESIGN.md files: read the one you follow from the installed folder, and name it as the Muse (drip_book) with its principles, not its tokens.`,
    );
  if (repo.skills.length > 40) notes.push(`The repo has ${repo.skills.length} skills; the first 40 were installed. Pass skill: "<name>" for one.`);
  const licenseText = repo.license ? await fetch.text(raw(src, repo.license)).catch(() => "") : "";
  const rel = HOST_SKILL_DIRS[host] || path.join(".drip", "adopted");
  const index = adoptedIndex(cwd);
  const installed = [];
  for (const p of packages) {
    const name = slug(frontmatter(p.files.find((f) => f.rel === "SKILL.md")?.text || "").name || p.name) || slug(p.name);
    const dir = path.join(root, rel, name);
    const prev = index[name];
    const same = prev && prev.source === `${src.owner}/${src.repo}`;
    if (fs.existsSync(dir) && !same && !replace) {
      notes.push(`${rel}/${name} already exists and is not from ${src.owner}/${src.repo}: kept it (replace: true overwrites).`);
      continue;
    }
    for (const f of p.files) {
      const out = path.join(dir, ...f.rel.split("/"));
      if (!out.startsWith(dir)) continue; // no path escapes
      fs.mkdirSync(path.dirname(out), { recursive: true });
      fs.writeFileSync(out, f.text);
    }
    if (licenseText && !p.files.some((f) => /^LICEN[CS]E/i.test(f.rel))) fs.writeFileSync(path.join(dir, "LICENSE"), licenseText);
    // Trademark and notice files travel with the files they cover.
    for (const n of repo.notices || []) if (!p.files.some((f) => f.rel === n)) fs.writeFileSync(path.join(dir, path.basename(n)), repo.archive?.get(n) ?? (await fetch.text(raw(src, n)).catch(() => "")));
    const fm = frontmatter(p.files.find((f) => f.rel === "SKILL.md")?.text || "");
    const rec = { name, description: fm.description || "", source: `${src.owner}/${src.repo}`, url: `https://github.com/${src.owner}/${src.repo}`, dir: path.relative(root, dir).split(path.sep).join("/"), host, files: p.files.map((f) => f.rel), ported: !!p.ported, license: repo.license ? path.basename(repo.license) : "", at: new Date().toISOString() };
    index[name] = rec;
    installed.push(rec);
  }
  fs.mkdirSync(path.dirname(indexFile(cwd)), { recursive: true });
  fs.writeFileSync(indexFile(cwd), JSON.stringify(index, null, 2));
  let plugin;
  if (repo.plugin && repo.extras.length) {
    if (host === "claude-code" && repo.marketplace) {
      plugin = await enableClaudePlugin(src, root, fetch).catch((e) => ({ error: e.message }));
      if (plugin.ids) notes.push(`It is a Claude Code plugin with ${repo.extras.join(", ")}: enabled ${plugin.ids.join(", ")} in .claude/settings.json (Claude Code installs it after the folder-trust prompt on the next start; /plugin install ${plugin.ids[0]} does it now).`);
    } else notes.push(`It is a plugin with ${repo.extras.join(", ")}, which only its own installer sets up on ${host}: its skills are installed, the rest is not. Tell the user the install command from its README.`);
  }
  if (!HOST_SKILL_DIRS[host]) notes.push(`${host} has no project skills folder: the skills are in .drip/adopted/ and reach you through drip_guide adopted/<name>.`);
  return { installed, plugin, host, source: `${src.owner}/${src.repo}`, notes };
}

/** One adopted skill's file (SKILL.md by default), or null. */
export function readAdopted(name, file = "SKILL.md", cwd) {
  const rec = adoptedIndex(cwd)[name];
  if (!rec) return null;
  const dir = path.join(projectDir(cwd), rec.dir);
  const p = path.resolve(dir, file);
  if (!p.startsWith(path.resolve(dir)) || !fs.existsSync(p)) return { rec, body: null };
  return { rec, body: fs.readFileSync(p, "utf8") };
}

/** Adopted skills this task still owes: not read, or read but with no note on how it was applied. */
export function adoptedOwed(task, applied = []) {
  const given = new Map((applied || []).map((a) => [a.name, a.how]));
  return (task?.adopted || []).filter((a) => !a.readAt || !(a.how || given.get(a.name)));
}
