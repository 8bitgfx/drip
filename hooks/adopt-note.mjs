// The one line the prompt hook adds when the user sends a skill, plugin or design-rules link. Node built-ins only.
// A link to a skill, plugin or rules repo: install it for real (skill_adopt), never "read the README, done".
const SKILL_PAGE = /https?:\/\/(?:www\.)?(?:skills\.sh|ui-skills\.com|skills\.[\w-]+\.[a-z]+|[\w.-]+\/(?:[\w.-]+\/)*skills?\/)[^\s)>"']*/i;
const REPO = /https?:\/\/github\.com\/[\w.-]+\/[\w.-]+[^\s)>"']*/i;
const ADOPT_WORDS = /\b(skill|skills|plugin|install|use|add|integrate|include|port|adopt|muse|rules|design|great for)\b/i;
export function adoptNote(prompt, inTask) {
  const p = String(prompt || "");
  const url = (p.match(SKILL_PAGE) || p.match(REPO) || [])[0];
  if (!url || (!inTask && !SKILL_PAGE.test(p) && !ADOPT_WORDS.test(p.replace(url, " ")))) return "";
  return `\n[Drip] The user sent ${url}. If it is a skill, plugin or design-rules repo, INSTALL it: skill_adopt({ url: "${url}" }) (ToolSearch select:mcp__plugin_drip_drip__skill_adopt if it isn't loaded), then read it with drip_guide adopted/<name> and use it on the request. Reading the README and saying it's done is not installing it. If it is a repo of brand DESIGN.md files, muse_system may already have it.`;
}
