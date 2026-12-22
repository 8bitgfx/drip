// Vector art tools (/drip:art and /drip:icons): a contact sheet to judge SVGs, a linter for drawn SVG, and an export
// (SVGO when installed, then WebP/PNG at 1x and 2x). The art itself is built in code by the agent (see skills/drip-art).
import { criticOn } from "../../core/config.mjs";
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { imageBlock, textBlock } from "../../core/images.mjs";
import { projectDir } from "../../core/paths.mjs";
import { renderHtml, rendersDir, stamp } from "../../core/render.mjs";
import { blocks, safe } from "../../core/result.mjs";
import { optimizeSvg, previewBlock, projectPath, rasterizeSvg, saveFile } from "../studio/raster.mjs";
import { FAMILIES, lintSvg } from "./lint.mjs";
import { aspectOf, buildSheet, loadSvgText } from "./sheet.mjs";

const FAMILY_IDS = Object.keys(FAMILIES);

/** Natural width of the art in px: the width attribute, else the viewBox width. */
function naturalWidth(svg) {
  const tag = (String(svg).match(/<svg\b[^>]*>/i) || [""])[0];
  const w = parseFloat((tag.match(/\swidth\s*=\s*["']([\d.]+)/i) || [])[1]);
  if (w > 0) return w;
  const v = String((tag.match(/viewBox\s*=\s*["']([^"']+)["']/i) || [])[1] || "").split(/[\s,]+/).map(Number);
  return v.length === 4 && v[2] > 0 ? v[2] : 1024;
}

export function register(server, ctx) {
  server.registerTool(
    "art_sheet",
    {
      title: "Contact sheet for SVG art or icons",
      description:
        "Render SVG files (or inline SVG) into ONE labelled contact sheet, one row per file, each shown at every size on a light and a dark ground, so you can judge illustrations and icons side by side. " +
        "For art: sizes [1, 0.25] (full width and a quarter: does it still read small?). For icons: sizes in pixels [16, 24, 32] (values above 4 are px, 4 or less are scales) and fill: true to turn the body fill on (a CSS fill on the icon). " +
        "Saves a JPEG under .drip/renders/art/ and returns the image and its path. " +
        'Examples: art_sheet({ files: ["art/out/hero.svg", "art/out/spot-1.svg"] }) · art_sheet({ files: ["icons/home.svg", "icons/user.svg"], sizes: [16, 24, 32], fill: true })',
      inputSchema: {
        files: z.array(z.string()).min(1).max(24).describe("Project paths to .svg files, or inline SVG markup"),
        sizes: z.array(z.number().positive().max(2000)).min(1).max(5).optional().describe("Default [1, 0.25]. 4 or less = scale of the full tile (420px wide); above 4 = pixels"),
        grounds: z.array(z.enum(["light", "dark"])).min(1).max(2).optional().describe('Default ["light", "dark"]'),
        fill: z.boolean().optional().describe("Icons: turn the body fill on (svg { fill: currentColor })"),
        names: z.array(z.string()).optional().describe("Row labels, in the order of files (default: the file names)"),
        out: z.string().optional().describe("Project path for the JPEG (default .drip/renders/art/sheet-<time>.jpg)"),
      },
    },
    safe(async ({ files, sizes = [1, 0.25], grounds = ["light", "dark"], fill = false, names, out }) => {
      const root = projectDir();
      const items = files.map((f, i) => ({ name: names?.[i] || (/^\s*(<\?xml|<svg)/i.test(f) ? `inline ${i + 1}` : path.basename(f)), svg: loadSvgText(f, root) }));
      const sheet = buildSheet(items, { sizes, grounds, fill });
      const file = out ? projectPath(out) : path.join(rendersDir("art"), `sheet-${stamp()}.jpg`);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      const jpg = await renderHtml(sheet.html, file, { width: sheet.width, height: sheet.height, format: "jpeg", quality: 90, config: ctx.config() });
      const rel = path.relative(root, file).replace(/\\/g, "/");
      return blocks([
        textBlock(
          `Sheet saved: ${rel} (${sheet.width}x${sheet.height}, ${items.length} rows, sizes ${sizes.join(" / ")}, grounds ${grounds.join(" + ")}).\n` +
            "Read it like a client: does each piece still read at the small size, hold on the dark ground, and share one palette and one line weight with its neighbours? " +
            `Next: art_lint each file${criticOn(ctx.config()) ? `, then critic_prepare({ kind: "any", targets: ["${rel}"] })` : ", fix, then art_export"}.`,
        ),
        imageBlock(jpg),
      ]);
    }),
  );

  server.registerTool(
    "art_lint",
    {
      title: "Lint a drawn SVG",
      description:
        "Static checks on one SVG (illustration or icon): viewBox present, no <text>, no raster <image>, unique ids, colour count within the palette or the family's maximum (dE < 3 tolerance), at most 3 stroke widths, no stroke-width in CSS, " +
        "at most 400 paths and 150 KB, no <filter> unless the family is risograph, no gradients unless allowed, no slivers between shapes at 25% scale. Returns JSON { errors, warnings, stats }; fix every error. " +
        `Families: ${FAMILY_IDS.join(", ")}. Example: art_lint({ file: "art/out/hero.svg", family: "flat-geometric", palette: ["#ffffff","#f4c20d","#ff6b4a","#2d4bd1","#14a89a","#f2a6c8","#1b1b1f"] })`,
      inputSchema: {
        file: z.string().describe("Project path to the .svg (or inline SVG markup)"),
        palette: z.array(z.string()).optional().describe("The project's palette (hex). Every colour used must be within dE 3 of one of them"),
        family: z.enum(FAMILY_IDS).optional().describe("Style family (sets the colour maximum and whether filters are allowed). Default flat-geometric"),
        gradients: z.boolean().optional().describe("True only when the Book allows gradients"),
      },
    },
    safe(async ({ file, palette, family, gradients }) => {
      const svg = loadSvgText(file, projectDir());
      const r = lintSvg(svg, { palette, family, gradients });
      const verdict = r.errors.length ? `${r.errors.length} error(s): fix them, then lint again.` : r.warnings.length ? "No errors; read the warnings." : "Clean.";
      return blocks([textBlock(`${verdict}\n${JSON.stringify(r, null, 2)}`)]);
    }),
  );

  server.registerTool(
    "art_export",
    {
      title: "Export art: SVGO, WebP and PNG",
      description:
        "Optimise an SVG with SVGO when it is installed (cd ~/.drip/vendor && npm i svgo; otherwise the SVG is copied unchanged), then rasterise it through the headless browser to WebP and/or PNG at 1x and 2x of its natural width. " +
        "Files go to <out dir> (default: an export/ folder next to the SVG) as <name>.svg, <name>@1x.webp, <name>@2x.png. " +
        'Example: art_export({ file: "art/out/hero.svg", sizes: [1, 2], formats: ["webp", "png"] })',
      inputSchema: {
        file: z.string().describe("Project path to the .svg"),
        sizes: z.array(z.number().positive().max(4)).min(1).max(3).optional().describe("Multipliers of the natural width. Default [1, 2]"),
        formats: z.array(z.enum(["webp", "png"])).min(1).max(2).optional().describe('Default ["webp", "png"]'),
        outDir: z.string().optional().describe("Project folder for the files (default: export/ next to the SVG)"),
        rasterizer: z.enum(["browser", "resvg"]).optional(),
      },
    },
    safe(async ({ file, sizes = [1, 2], formats = ["webp", "png"], outDir, rasterizer }) => {
      const root = projectDir();
      const src = projectPath(file);
      if (!fs.existsSync(src)) throw new Error(`SVG not found: ${file}`);
      const svg = fs.readFileSync(src, "utf8");
      const dir = outDir ? projectPath(outDir) : path.join(path.dirname(src), "export");
      const stem = path.basename(src, path.extname(src));
      const rel = (p) => path.relative(root, p).replace(/\\/g, "/");
      const opt = await optimizeSvg(svg);
      const saved = [saveFile(rel(path.join(dir, `${stem}.svg`)), opt.svg)];
      const w1 = Math.min(4096, Math.round(naturalWidth(svg)));
      const aspect = aspectOf(svg);
      let first = null;
      for (const s of sizes) {
        const width = Math.min(8192, Math.round(w1 * s));
        const height = Math.max(1, Math.round(width / aspect));
        for (const format of formats) {
          const buf = await rasterizeSvg(svg, { width, height, format, maxKB: 1500, rasterizer, config: ctx.config() });
          first ||= buf;
          saved.push(saveFile(rel(path.join(dir, `${stem}@${s}x.${format}`)), buf));
        }
      }
      const preview = first ? await previewBlock(first) : null;
      return blocks([
        textBlock(`Exported ${saved.length} files${opt.optimized ? " (SVGO applied)" : " (SVGO not installed: the SVG was copied as is; npm i svgo in ~/.drip/vendor to shrink it)"}:\n${saved.map((f) => `- ${f.rel} (${f.kb} KB)`).join("\n")}\n1x = ${w1}px wide.`),
        ...(preview ? [preview] : []),
      ]);
    }),
  );
}
