// Icons through Iconify's public API (200k+ icons from 150+ open sets, no key).
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { get } from "../../core/http.mjs";
import { projectDir } from "../../core/paths.mjs";
import { previewHtml } from "../../core/preview.mjs";
import { blocks, safe, text } from "../../core/result.mjs";

const API = "https://api.iconify.design";
// Logos of AI models and labs (@lobehub/icons-static-svg, MIT), as "lobe:<name>". The marks stay their owners' trademarks.
const LOBE = "https://cdn.jsdelivr.net/npm/@lobehub/icons-static-svg@latest/icons";
const LOBE_LIST = "https://data.jsdelivr.com/v1/packages/npm/@lobehub/icons-static-svg";
const BRAND_SETS = "logos,simple-icons,devicon";
const WEEK = 7 * 24 * 3600e3;

/** Where an icon's SVG lives. */
export const iconUrl = (name, size) => {
  const [prefix, icon] = name.split(":");
  return prefix === "lobe" ? `${LOBE}/${icon}.svg` : `${API}/${prefix}/${icon}.svg${size ? `?height=${size}` : ""}`;
};

/** Logo names that match, the colour mark first, then the one-colour mark; wordmarks ("-text") last. */
export function rankLogos(names, query) {
  const words = String(query).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  const score = (n) => {
    const base = n.replace(/-(color|text|brand|brand-color|text-cn)$/g, "");
    if (!words.some((w) => base === w || base.startsWith(w) || (w.length > 3 && base.includes(w)))) return 0;
    return (words.includes(base) ? 10 : 4) + (/-color$/.test(n) ? 2 : 0) - (/-(text|brand)/.test(n) ? 3 : 0);
  };
  return names.map((n) => [n, score(n)]).filter(([, s]) => s > 0).sort((a, b) => b[1] - a[1] || a[0].length - b[0].length).map(([n]) => n);
}

async function brandSearch(query, limit) {
  const lobe = async () => {
    const { body: pkg } = await get(LOBE_LIST, { as: "json", ttlMs: WEEK });
    const { body } = await get(`${LOBE_LIST}@${pkg.tags.latest}?structure=flat`, { as: "json", ttlMs: WEEK });
    const names = (body.files || []).map((x) => /^\/icons\/(.+)\.svg$/.exec(x.name)?.[1]).filter(Boolean);
    return rankLogos(names, query).map((n) => `lobe:${n}`);
  };
  const iconify = async () => (await get(`${API}/search?query=${encodeURIComponent(query)}&limit=32&prefixes=${BRAND_SETS}`, { as: "json", ttlMs: WEEK })).body.icons || [];
  const [a, b] = await Promise.all([lobe().catch(() => []), iconify().catch(() => [])]);
  return [...a.slice(0, Math.ceil(limit * 0.6)), ...b].slice(0, limit);
}

export function register(server, ctx) {
  server.registerTool(
    "icons_search",
    {
      title: "Search icons",
      description:
        "Search icons by meaning ('upload', 'credit card', 'sparkline'). Restrict to the project's ONE icon family with `set` (lucide, ph, tabler, heroicons, radix-icons, iconoir, hugeicons, ri, material-symbols). " +
        "Without `set`, compare families in the preview and pick one for the whole project. " +
        "brand: true finds real logos instead (query: one name, e.g. 'claude', 'openai', 'github'): AI models and labs, products, languages, in their own colours or one colour.",
      inputSchema: { query: z.string(), set: z.string().optional(), limit: z.number().int().min(4).max(64).optional(), preview: z.boolean().optional(), brand: z.boolean().optional().describe("Real brand and AI logos, not UI icons") },
    },
    safe(async ({ query, set, limit = 12, preview = true, brand }) => {
      const url = `${API}/search?query=${encodeURIComponent(query)}&limit=${Math.max(32, limit)}${set ? `&prefix=${encodeURIComponent(set)}` : ""}`;
      const icons = brand ? await brandSearch(query, limit) : ((await get(url, { as: "json", ttlMs: WEEK })).body.icons || []).slice(0, limit);
      if (!icons.length) return text(`No icons for "${query}"${set ? ` in ${set}` : ""}.${brand ? " No logo found: write the name as text, never draw a stand-in." : ""}`);
      const how = brand ? "icons_get saves the SVGs (dir). Names ending in -color carry the brand's colours; the others are one colour (currentColor), for dark grounds. Keep the mark's shape and colours as they are." : "Get SVG / install: icons_get. React: lucide-react / @phosphor-icons/react / @tabler/icons-react, or @iconify/react <Icon icon=\"set:name\" />.";
      const content = [{ type: "text", text: `${icons.length} ${brand ? "logos" : "icons"}:\n${icons.join("  ")}\n\n${how}` }];
      if (preview) {
        const html = `<div style="display:grid;grid-template-columns:repeat(8,1fr);gap:10px;padding:16px;font:11px system-ui;background:#fff">${icons
          .map((i) => `<div style="text-align:center"><img src="${iconUrl(i, 40)}" width="40" height="40"><div style="margin-top:4px;color:#555;word-break:break-all">${i}</div></div>`)
          .join("")}</div>`;
        const img = await previewHtml(html, { width: 1000, height: 120 + Math.ceil(icons.length / 8) * 80, config: ctx.config() });
        if (img) content.push(img);
      }
      return blocks(content);
    }),
  );

  server.registerTool(
    "icons_get",
    {
      title: "Get icon SVGs",
      description: "Returns SVG markup for icons ('lucide:upload') and logos ('lobe:claude-color'), optionally saving them as files into the project (`dir`). Uses currentColor so they follow text colour.",
      inputSchema: { icons: z.array(z.string()).min(1).max(40), size: z.number().int().optional(), dir: z.string().optional().describe("Project folder to save .svg files into") },
    },
    safe(async ({ icons, size, dir }) => {
      const out = await Promise.all(
        icons.map(async (name) => {
          const [prefix, icon] = name.split(":");
          let { body } = await get(iconUrl(name, size), { ttlMs: 30 * 24 * 3600e3 });
          if (prefix === "lobe") body = String(body).replace(/(height|width)="1em"/g, `$1="${size || 24}"`).replace(/ style="[^"]*"/, "");
          if (dir) {
            const target = path.resolve(projectDir(), dir, `${icon}.svg`);
            fs.mkdirSync(path.dirname(target), { recursive: true });
            fs.writeFileSync(target, body);
            return `${name} -> ${path.join(dir, `${icon}.svg`)}`;
          }
          return `${name}:\n${body}`;
        }),
      );
      // Saved files are not echoed back: that is just tokens.
      if (dir) return text(`Saved ${out.length} icon(s) to ${dir}:\n${out.join("\n")}`);
      return text(out.join("\n\n"));
    }),
  );
}
