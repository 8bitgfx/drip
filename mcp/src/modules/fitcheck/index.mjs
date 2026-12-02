// Fit check: look at the real result, next to the chosen direction, and score it honestly.
import path from "node:path";
import { z } from "zod";
import { fetchImage, contactSheet, imageBlock, textBlock } from "../../core/images.mjs";
import { projectDir } from "../../core/paths.mjs";
import { blocks, safe, text } from "../../core/result.mjs";
import { isPersuade, loadState, reconcileWorkspace, updateState } from "../../core/state.mjs";
import { artifactRev, markShot } from "../../core/evidence.mjs";
import { thumbUrl } from "../refs/dribbble.mjs";
import { loadBoard } from "../board/store.mjs";
import fs from "node:fs";
import { capture, captureStates, formatAudit, judgeAudit, STEP } from "../../core/cdp.mjs";
import { craftIssues, splitLine } from "../../core/craftaudit.mjs";
import { autoInstallUiTools, runUiLint } from "../../core/uilint.mjs";
import { adoptedOwed } from "../../core/adopt.mjs";
import { designDoc } from "../../core/skills.mjs";
import { designDrift } from "./drift.mjs";
import { toUrl } from "../../core/serve.mjs";
import * as compare from "./compare.mjs";
import * as readme from "./readme.mjs";
import { rendersDir, stamp } from "../../core/render.mjs";
import { screenshot } from "../../core/chrome.mjs";
import { formatIssues, lintFiles } from "./lint.mjs";
import { restitchIfStale } from "../swarm/index.mjs";
import { pieceReview, unusedPieces } from "../../core/pieces-check.mjs";

/** A blocker that means the page is broken (something cut off, covered, sideways, unfilled), not a number to tune. */
export const isHard = (b) => /(^|: )broken:|not fully inside|not in the first viewport|placeholder|covers|covered|sideways|horizontal overflow|clipped|cut off|same picture|piece not on the page|type off the scale|is drawn over|no h1/i.test(String(b));

const CRITERIA = ["hierarchy", "layout", "type", "color", "imagery", "polish", "copy", "fidelity"];

export function register(server, ctx) {
  compare.register(server, ctx);
  readme.register(server, ctx);
  server.registerTool(
    "fitcheck_shot",
    {
      title: "Screenshot the result",
      description:
        "Captures the WHOLE running page at phone and desktop sizes (screen-sized slices from top to bottom, not just the first screen) and MEASURES it: " +
        "horizontal overflow, number of text sizes and font families, share of tiny text, paragraph size, monospace share, empty stretches, imagery. " +
        "Blockers in the audit must be fixed before fitcheck_done can pass. Use it instead of improvising screenshots. url can be a dev-server URL or a local .html file / folder (served for you on a free port; no dev server needed). " +
        "Every section of a long page appears in at least one slice (more than maxSlices if the page has that many sections). " +
        "hero: true shoots only the first viewport and runs the hero gate (playbook P31): the h1 and the primary action must sit fully inside it and nothing may be cut off at the edges; do it after building nav + hero, before any section. " +
        "numbersOnly: true returns the measured blockers and numbers with NO images (cheap re-checks after a fix; it never records a pass: the verdict still needs one real shot). " +
        "section: \"<css selector>\" shoots just that section (phone and desktop) instead of the page. " +
        "Several states or pages at once: fitcheck_shot({ urls: [\"http://localhost:3000/?state=typing\", \"http://localhost:3000/?state=result\"], numbersOnly: true }). " +
        "Example: fitcheck_shot({ url: \"http://localhost:3000\", hero: true }) or fitcheck_shot({ url, numbersOnly: true }) or fitcheck_shot({ url, section: \"#pricing\" })",
      inputSchema: {
        url: z.string().optional().describe("e.g. http://localhost:3000/pricing, or index.html / site/ (served automatically)"),
        urls: z.array(z.string()).max(8).optional().describe("Several pages or states in ONE call (e.g. every ?state= of an app screen, or /, /pricing, /about): each is shot and measured, one reply. Prefer this over one call per state"),
        sizes: z.array(z.object({ name: z.string(), width: z.number(), height: z.number() })).optional(),
        maxSlices: z.number().int().min(1).max(10).optional().describe("Slices per size (default 5 desktop, 4 phone); long pages are sampled evenly"),
        hero: z.boolean().optional().describe("Only the first viewport, judged by the hero gate"),
        numbersOnly: z.boolean().optional().describe("Measured blockers and numbers only, no images. Does not count as the fit check (shoot once with images before fitcheck_done)"),
        section: z.string().optional().describe('CSS selector of one section to shoot at both sizes (e.g. "#pricing", "main > section:nth-of-type(3)")'),
        steps: z
          .array(STEP)
          .max(12)
          .optional()
          .describe(
            'Interactions to capture as states, with real mouse and keyboard input (drag handlers fire). Each step screenshots the desktop viewport. e.g. [{ do: "drag", selector: ".sheet:nth-child(1)", to: { x: 400, y: 60 }, label: "sheets dragged apart" }, { do: "click", selector: "[data-work=2]", label: "work 2 open" }, { do: "key", text: "Escape" }]',
          ),
        app: z.boolean().optional().describe("An app/tool screen rather than a landing page, portfolio or showcase (the page-scale checks are relaxed). Default: from the task's surface"),
        images: z.enum(["small", "sheet", "all", "none"]).optional().describe("Fast loop default: small (one small sheet per size) the first time you see the page, none (numbers and file paths) after that, because every image stays in your context for the rest of the task. sheet: one full-size contact sheet per size. all: every slice full size (to read small text). Every slice is always saved to disk"),
      },
    },
    safe(async (args) => {
      // Several pages or states in one call (?state=typing, ?state=result, /pricing...): one shot each, one reply.
      const many = args.urls?.length ? [...new Set([args.url, ...args.urls].filter(Boolean))] : null;
      if (!args.url && !many) return text("Pass url, or urls for several pages or states at once.", true);
      try {
        restitchIfStale(loadState().task); // a section file changed since page_stitch: put it in before shooting
        if (!loadState().task?.filmUrl && (args.url || many?.[0])) {
          const u = await toUrl(args.url || many[0]); // the film takes its frames from the page being checked
          updateState((st) => {
            if (st.task && !st.task.filmUrl) st.task.filmUrl = u;
          });
        }
      } catch {
        /* the shot still runs */
      }
      if (!many || many.length === 1) return shootRetry({ ...args, url: many ? many[0] : args.url });
      const content = [];
      let failed = false;
      for (const u of many) {
        const r = await shootRetry({ ...args, url: u });
        failed ||= !!r.isError;
        content.push(textBlock(`===== ${u} =====`), ...(r.content || []));
      }
      return { ...blocks(content), ...(failed ? { isError: true } : {}) };
    }),
  );

  /** A page that reloads under the browser (a dev server's hot reload right after a write) fails the first shot: retry once. */
  async function shootRetry(a) {
    try {
      return await shootOne(a);
    } catch (e) {
      if (!/navigated or closed|Target closed|Session closed|detached|ECONNREFUSED|ERR_CONNECTION/i.test(String(e?.message || e))) throw e;
      await new Promise((r) => setTimeout(r, 1500));
      return shootOne(a);
    }
  }

  /** What the fast loop says about the critic after a clean page check. */
  function criticLine(task, config) {
    const rec = (task?.critic?.records || []).filter((r) => r.kind === "build").at(-1);
    if (rec && rec.verdict !== "pass") return ` The critic said ${String(rec.verdict).toUpperCase()}: fix what it listed, then the user chooses (ship with the open points, or one more round), not your own pass.`;
    if (rec) return "";
    return config.gates.fastCritic
      ? " Before you show the user: the critic, once (critic_prepare kind build -> drip:critic -> critic_record); drip_end refuses without it."
      : " The critic is optional here: offer it in your hand-off for a second opinion (critic_prepare kind build), don't run it unasked.";
  }

  async function shootOne({ url: target, sizes, maxSlices, hero, app, steps, numbersOnly, section, images }) {
      // Every image stays in the director's context and is re-read on every later call. Fast loop: the first look at the
      // page is one small sheet per size; after that, shots are numbers only (the slices are on disk if a look is needed).
      const t0 = loadState().task;
      const fastTask = t0?.loop === "fast";
      const seen = !!t0?.fitcheck?.seenAt;
      const mode = images || (fastTask ? (hero || !seen ? "small" : "none") : hero ? "all" : "sheet");
      const recordable = mode !== "none" || (fastTask && seen); // a numbers-only re-shoot counts once the page was looked at
      const config = ctx.config();
      const url = await toUrl(target);
      const persuade = app === undefined ? isPersuade(loadState().task) : !app;
      const list = sizes || config.fitcheck.sizes;
      const dir = rendersDir(`fitcheck-${stamp()}`);
      const content = [];
      const audits = [];
      const files = [];
      // The craft probe (spacing, corners, icons, colour split) runs inside capture(): one page load per width.
      const wantCraft = !hero && !section;
      const caps = await Promise.all(list.map((s) => capture(url, { width: s.width, height: s.height, maxSlices: hero ? 1 : section ? 3 : maxSlices || (s.width < 600 ? 4 : 5), scale: s.width > 1200 ? 1200 / s.width : 1, shots: !numbersOnly, section: section || null, craft: wantCraft, config })));
      const crafts = caps.map((c) => (wantCraft ? c.audit?.craftRaw || null : null));
      if (section && caps.every((c) => c.audit?.section?.missing)) return text(`No element matches ${section} on ${url}. Check the selector (an id, class or \"main > section:nth-of-type(2)\").`, true);
      for (const [k, s] of list.entries()) {
        const r = caps[k];
        const j = judgeAudit(r.audit, { persuade, hero });
        audits.push({ size: s.name, width: s.width, audit: r.audit, ...j });
        content.push(textBlock(`${s.name} ${s.width}px · ${numbersOnly ? "numbers only" : section ? `section ${section} (${r.audit.section?.missing ? "not found" : `y ${r.audit.section?.top}, ${r.audit.section?.h}px tall`})` : `${r.slices.length} of ${r.sliceCount} screens${r.audit.sliceYs ? ` at y ${r.audit.sliceYs.join(", ")}` : ""}`}\n${formatAudit(r.audit, j)}`));
        for (const [i, sl] of r.slices.entries()) {
          const f = path.join(dir, `${s.name}-${String(i + 1).padStart(2, "0")}.jpg`);
          fs.writeFileSync(f, sl.buf);
          files.push(f);
          if (mode === "all" || (mode === "sheet" && r.slices.length === 1)) content.push(imageBlock(sl.buf));
        }
        if ((mode === "sheet" && r.slices.length > 1) || (mode === "small" && r.slices.length)) {
          // One image for the whole size, tiles in reading order, numbered; long edge kept under ~1560px (the model's own cap).
          // small: about a third of the pixels (layout, rhythm and scale still read; small text doesn't).
          const phone = s.width < 600;
          const cols = phone ? Math.min(r.slices.length, 5) : r.slices.length <= 1 ? 1 : r.slices.length <= 4 ? 2 : 3;
          const width = mode === "small" ? (phone ? 640 : 960) : phone ? 1500 : 1540;
          const tileW = Math.floor(width / cols);
          const tileH = Math.round(tileW * (s.height / s.width));
          content.push(imageBlock(await contactSheet(r.slices.map((x) => x.buf), { cols, tileW, tileH, fit: "contain", gap: 6 })));
        }
      }
      if (steps?.length && !hero && !numbersOnly && !section) {
        const desk = list.find((s) => s.width >= 1000) || list.at(-1);
        const states = await captureStates(url, steps, { width: desk.width, height: desk.height, config });
        for (const [i, st] of states.entries()) {
          content.push(textBlock(`State ${i + 1}: ${st.label}${st.error ? ` · STEP FAILED: ${st.error}` : ""}`));
          if (!st.buf?.length) continue;
          const f = path.join(dir, `state-${String(i + 1).padStart(2, "0")}.jpg`);
          fs.writeFileSync(f, st.buf);
          files.push(f);
          if (mode === "all") content.push(imageBlock(st.buf));
        }
        if (mode === "sheet" || mode === "small") {
          const bufs = states.filter((x) => x.buf?.length).map((x) => x.buf);
          const w = mode === "small" ? 960 : 1540;
          if (bufs.length) content.push(imageBlock(await contactSheet(bufs, { cols: Math.min(bufs.length, 3), tileW: Math.floor(w / Math.min(bufs.length, 3)), tileH: Math.round((Math.floor(w / Math.min(bufs.length, 3)) * desk.height) / desk.width), fit: "contain", gap: 6 })));
        }
      }
      const blockers = audits.flatMap((a) => a.blockers.map((b) => `${a.size}: ${b}`));
      // A named piece that isn't on the page: hand-made around a piece is a broken promise, not a number.
      if (!hero && !numbersOnly && !section) blockers.push(...unusedPieces(loadState().task));
      // Craft findings: errors are blockers (fitcheck_done refuses them unless the director recorded an exception); the rest are notes.
      const excepted = new Set((loadState().task?.fitcheck?.exceptions || []).map((e) => e.rule));
      const craftAll = [];
      crafts.forEach((c, k) => {
        if (c) for (const f of craftIssues(c, config)) craftAll.push({ ...f, size: list[k].name });
      });
      const craftSplit = crafts.map((c, k) => (c?.color && !c.color.skipped ? `${list[k].name} ${list[k].width}px: ${splitLine(c.color)}` : null)).filter(Boolean);
      for (const f of craftAll) {
        if (f.rule === "craft/target" && blockers.some((b) => /touch target|tap target/i.test(b))) f.dup = true; // the audit already says it
      }
      blockers.push(...craftAll.filter((f) => f.severity === "error" && !excepted.has(f.rule)).map((f) => `${f.size}: ${f.rule}: ${f.message} (fix: ${f.fix})`));
      updateState((st) => {
        if (st.task) {
          st.task.fitcheck.url = url;
          if (wantCraft && crafts.some(Boolean)) st.task.fitcheck.craft = { at: new Date().toISOString(), split: craftSplit, findings: craftAll.filter((f) => !f.dup).slice(0, 60).map(({ rule, severity, message, fix, size }) => ({ rule, severity, message, fix, size })) };
          if (!hero && !section) st.task.directorEdits = 0; // a page check starts the next fix list
          // images: "none" sends no pictures back: nobody looked, so it can't be the check of this version.
          if (!hero && !numbersOnly && !section && mode !== "none") st.task.fitcheck.seenAt = new Date().toISOString();
          if (numbersOnly || section || !recordable) {
            // Cheap re-checks: reported, never recorded as the fit check (no pictures looked at / only part of the page).
            st.task.fitcheck.numbersAt = new Date().toISOString();
            return;
          }
          const fast = st.task.loop === "fast";
          const broken = blockers.filter(isHard).length > 0; // fast loop: small numbers never block, a broken layout always does
          if (hero && (!blockers.length || (fast && !broken))) st.task.fitcheck.heroPassedAt = new Date().toISOString(); // only fitcheck_shot hero: true passes the hero gate
          if (hero && fast && !broken) {
            // Fast loop, first pass: the hero alone is what exists, so its shot is the check of this version (the turn may end here).
            st.task.fitcheck.lastShotAt = st.task.fitcheck.doneAt = new Date().toISOString();
            st.task.fitcheck.shotRev = st.task.fitcheck.doneRev = artifactRev(st.task);
            return;
          }
          if (hero) return; // a hero shot is not a fit check of the page
          st.task.fitcheck.shots += files.length;
          st.task.fitcheck.lastShotAt = new Date().toISOString();
          st.task.fitcheck.shotRev = artifactRev(st.task); // what this shot (and its measured blockers) is evidence of
          st.task.fitcheck.blockers = blockers;
          st.task.fitcheck.files = files;
          // A clean full shot of the current files IS the fit check: no self-scoring call needed. On the fast loop any full
          // shot is: its blockers are reported once, fixed in one pass, and never chased with re-check after re-check.
          if (!blockers.length || (fast && !broken)) {
            st.task.fitcheck.doneAt = st.task.fitcheck.lastShotAt;
            st.task.fitcheck.doneRev = st.task.fitcheck.shotRev;
          }
        }
      });
      if (!hero && !numbersOnly && !section && recordable) markShot(loadState().task); // what the pictures showed: files with these contents are not "unseen" later
      const list2 = blockers.map((b) => `- ${b}`).join("\n");
      let head;
      if (numbersOnly)
        head = `${blockers.length ? `MEASURED BLOCKERS (numbers only, no images):\n${list2}` : "No measured blockers (numbers only)."}\n\nThis is not the fit check: it has no pictures. Fix, re-run numbersOnly as needed, then shoot once with images before fitcheck_done.`;
      else if (section)
        head = `Section ${section} at both sizes (the page-wide numbers are in the text below${blockers.length ? `; ${blockers.length} blocker(s)` : ""}). Look at it, fix, and shoot the whole page once more before fitcheck_done.`;
      else {
        const judge =
          "Now judge the slices like a design director, not the author (drip_guide fitcheck): hierarchy, scale (is the type big and confident enough?), empty stretches, " +
          "off-system type, imagery, slop tells, the phone layout, missing states. The sheet shows every screen small; to read fine text use images: \"all\" or section: \"#id\". Fix, re-shoot, then the critic. Files for the critic: " +
          dir;
        head = hero
          ? blockers.length
            ? `HERO GATE FAILED (fix before writing any section):\n${list2}\n\nRedo the hero bigger and fully inside the first screen, then fitcheck_shot({ url, hero: true }) again.\n\n${judge}`
            : `HERO GATE PASSED. Now look: could this be any brand's hero? If not, build the sections in plan order (playbook P24-P32), then fitcheck_shot the whole page.\n\n${judge}`
          : `${blockers.length ? `MEASURED BLOCKERS (fix before fitcheck_done can pass):\n${list2}` : "No measured blockers: the page check is recorded for this version (no fitcheck_done needed). Look at the sheet, fix what looks wrong, then the critic."}\n\n${judge}`;
      }
      if (loadState().task?.loop === "fast" && !numbersOnly && !section) {
        const hard = blockers.filter(isHard);
        const soft = blockers.filter((b) => !isHard(b));
        const brokenText = hard.length ? `BROKEN (the user must never see this; fix it, then shoot again):\n${hard.map((b) => `- ${b}`).join("\n")}\n\n` : "";
        const softText = soft.length ? `Worth fixing in the same edit (numbers, not breakage; no extra round for these):\n${soft.map((b) => `- ${b}`).join("\n")}\n\n` : "";
        head = hero
          ? `${brokenText}${softText}${hard.length ? "The hero check is NOT recorded until nothing is broken." : `${soft.length ? "" : "Hero clean. "}Look at it: is it a polished, proven pattern with the product on show, and real pictures (not one repeated)? ${loadState().task?.whole === false ? "Then show the user the hero and stop: they asked to see it first." : "Then go straight on to the sections (one build_prepare with every section; its one or two builders in one message): the user sees the finished page, not a question."}`}`
          : `${brokenText}${softText}${hard.length ? "The page check is NOT recorded until nothing is broken." : "The page check is recorded for this version."} ${mode === "none" ? `Numbers only: you looked at this page earlier in the task, so no pictures this time (the slices are in ${dir}; images: "small" if you really need a look).` : "Look at the sheet once."} Fixes go as ONE list: small ones in one edit of yours, the rest in one SendMessage to the builder that wrote the section. Then one more shot, and show the user.${criticLine(loadState().task, ctx.config())}`;
      }
      // Pieces worth a second look (unchanged from the library, demo effects or colours): notes for a decision, never blockers.
      const review = !hero && !numbersOnly && !section ? pieceReview(loadState().task) : [];
      if (review.length) head += `\n\nPIECES TO REVIEW (keep what fits, change what doesn't; one line each in the fix list):\n${review.map((r) => `- ${r}`).join("\n")}`;
      if (craftSplit.length) head += `\n\nColour split (60/30/10): ${craftSplit.join(" | ")}`;
      const notes = craftAll.filter((f) => !f.dup && (f.severity !== "error" || excepted.has(f.rule)));
      if (notes.length) {
        const rows = notes.slice(0, 14).map((f) => `- [${f.severity}${excepted.has(f.rule) ? ", exception recorded" : ""}] ${f.size}: ${f.rule}: ${f.message}${f.css ? ` -> ${f.css}` : ""} (fix: ${f.fix})`);
        if (notes.length > 14) rows.push(`- ... ${notes.length - 14} more (drip_check lists them all)`);
        head += `\n\nCRAFT (measured on the page; fix what is wrong, they are not blockers):\n${rows.join("\n")}`;
      }
      content.unshift(textBlock(head));
      return blocks(content);
  }


  server.registerTool(
    "fitcheck_compare",
    {
      title: "Compare with the chosen direction",
      description: "Puts a screenshot of the page next to the CHOSEN direction's comp (the first-viewport comp the user picked), in one picture, so you can see whether the build actually matches what was agreed. Falls back to the direction's reference shots when no comp was rendered.",
      inputSchema: { url: z.string().optional().describe("Page to shoot; defaults to the last fitcheck_shot URL") },
    },
    safe(async ({ url }) => {
      const { task } = loadState();
      const target = url || task?.fitcheck?.url;
      if (!target) return text("No page URL. Pass url or run fitcheck_shot first.", true);
      const board = task?.board?.id && loadBoard(task.board.id);
      const dir = board?.directions.find((d) => d.name === board.chosen);
      const content = [];
      const shot = await screenshot(target, { width: 1440, height: 900, format: "jpeg", quality: 80, config: ctx.config() });
      const tile = dir?.tile && fs.existsSync(dir.tile) ? fs.readFileSync(dir.tile) : null;
      if (dir && tile) {
        // The chosen direction's own comp (what the user picked) beside the build, at the same size: one picture.
        const sheet = await contactSheet([shot, tile], { cols: 2, tileW: 720, tileH: 450, fit: "contain", gap: 12 });
        content.push(
          textBlock(`LEFT (1) the build (${target}) · RIGHT (2) the chosen direction "${dir.name}", its comp: ${dir.summary}
Adjectives: ${dir.adjectives.join(", ")} · Palette: ${dir.palette.join(" ")} · Type: ${dir.type}`),
          imageBlock(sheet),
        );
      } else {
        content.push(textBlock(`The build (${target}):`), imageBlock(shot));
        if (dir) {
          // No rendered comp on record: the direction's reference shots are all there is to compare with.
          const items = dir.items.map((k) => board.items.find((it) => it.key === k)).filter((it) => it?.image);
          const bufs = await Promise.all(items.slice(0, 9).map((it) => fetchImage(it.source === "dribbble" ? thumbUrl(it.image, 480, 360) : it.image).then((r) => r.buf).catch(() => Buffer.alloc(0))));
          content.push(
            textBlock(`No rendered comp for "${dir.name}" (board_directions renders them), so here are its references: ${dir.summary}\nAdjectives: ${dir.adjectives.join(", ")} · Palette: ${dir.palette.join(" ")} · Type: ${dir.type}\nNotes:\n${items.map((it, i) => `${i + 1}. ${it.note}`).join("\n")}`),
            imageBlock(await contactSheet(bufs, { cols: 3, tileW: 480, tileH: 360 })),
          );
        } else content.push(textBlock("No chosen direction on record (quick loop or no board). Compare against DESIGN.md instead."));
      }
      content.push(textBlock("Does the build carry the direction's adjectives, palette discipline, type and density? Name each gap and fix it."));
      return blocks(content);
    }),
  );

  server.registerTool(
    "fitcheck_lint",
    {
      title: "Static slop and polish checks",
      description: "Scans UI files for AI-slop tells and polish problems (purple gradients, emoji icons, filler copy, removed focus rings, transition-all, 100vh, fake stats…), and checks DESIGN.md against the code (colours, fonts, kit placeholders). Defaults to the files changed in this task.",
      inputSchema: { files: z.array(z.string()).optional() },
    },
    safe(async ({ files }) => {
      const { task } = loadState();
      const root = projectDir();
      const list = (files?.length ? files : [...new Set((task?.uiWrites || []).map((w) => w.file))]).map((f) => path.resolve(root, f));
      if (!list.length) return text("No files given and none recorded for this task.", true);
      const issues = lintFiles(list, root);
      updateState((st) => {
        if (st.task) st.task.fitcheck.lintAt = new Date().toISOString();
      });
      const doc = designDoc(root);
      let drift = "";
      if (doc) {
        const d = designDrift(root, doc.file);
        drift = d.issues.length ? `\n\n${doc.rel} vs the code (${d.files} style files, ${d.tokenCount} tokens):\n- ${d.issues.join("\n- ")}` : `\n\n${doc.rel} matches the code's colours and fonts.`;
      }
      return text(`${list.length} file(s) checked.\n${formatIssues(issues, root)}${drift}`);
    }),
  );

  server.registerTool(
    "fitcheck_done",
    {
      title: "Record the fit check verdict",
      description:
        "Record your honest scores (1-5) after looking at fitcheck_shot images. A verdict of 'pass' needs every score >= 4 and no open slop tells; otherwise list the fixes and do them, then shoot again. " +
        "Ending your turn after UI changes is blocked until a passing fit check is recorded (or the user accepts the listed gaps).",
      inputSchema: {
        scores: z.object(Object.fromEntries(CRITERIA.map((c) => [c, z.number().int().min(1).max(5)]))),
        verdict: z.enum(["pass", "fail"]),
        fixes: z.array(z.string()).describe("What you fixed, or what is still wrong"),
        acceptedByUser: z.boolean().optional().describe("True only if the user said to ship despite the remaining gaps"),
        exceptions: z.array(z.object({ rule: z.string().describe('e.g. "craft/padding-mismatch"'), why: z.string().min(8).describe("Why this finding is intended here; the critic reads it") })).max(12).optional().describe("Error-level craft or UI-lint findings you decided to keep, each with a reason. Without one, fitcheck_done refuses while the finding stands"),
        adopted: z.array(z.object({ name: z.string(), how: z.string().min(12) })).optional().describe("For each skill installed with skill_adopt in this task: where and how it shaped the page"),
      },
    },
    safe(async ({ scores, verdict, fixes, acceptedByUser, exceptions, adopted }) => {
      const low = Object.entries(scores).filter(([, v]) => v < 4);
      reconcileWorkspace(); // UI edits no hook saw (shell, other tools) count as changes after the shot
      const { task: t0 } = loadState();
      if (t0 && !t0.fitcheck?.lastShotAt) return text("Shoot the page first: fitcheck_shot({ url }). A fit check needs the measured, full-page capture.", true);
      // Write times only matter when the content differs: a script that rewrote the same bytes after the shot changed nothing.
      if (t0 && t0.lastUiWriteAt && t0.fitcheck.lastShotAt < t0.lastUiWriteAt && !(t0.fitcheck.shotRev && t0.fitcheck.shotRev === artifactRev(t0))) return text("The UI changed after the last fitcheck_shot. Shoot it again so the verdict is about the current page.", true);
      if (t0 && t0.fitcheck.shotRev && t0.fitcheck.shotRev !== artifactRev(t0)) return text("The files, DESIGN.md or direction changed after the last fitcheck_shot (the evidence belongs to an earlier version). Shoot it again so the verdict is about what exists now.", true);
      const exc = [...(t0?.fitcheck?.exceptions || []).filter((e) => !(exceptions || []).some((n) => n.rule === e.rule)), ...(exceptions || [])];
      const excused = (b) => exc.some((e) => String(b).includes(`: ${e.rule}:`));
      const blockers = (t0?.fitcheck?.blockers || []).filter((b) => !excused(b));
      const owed = verdict === "pass" ? adoptedOwed(t0, adopted) : [];
      if (owed.length) return text(`Can't pass yet: ${owed.map((a) => (a.readAt ? `say how ${a.name} was applied` : `${a.name} was installed but never read: drip_guide adopted/${a.name}, then apply it`)).join("; ")}. Then fitcheck_done({ ..., adopted: [{ name, how }] }).`, true);
      if (adopted?.length)
        updateState((st) => {
          for (const g of adopted) {
            const a = (st.task?.adopted || []).find((x) => x.name === g.name);
            if (a) a.how = g.how;
          }
        });
      // UI lint errors (shadcn/lint, react-doctor, design.md, token drift) from the files this task wrote: external linters run here, not in the hooks.
      if (verdict === "pass" && !acceptedByUser) {
        const files = [...new Set((t0?.uiWrites || []).map((w) => path.relative(projectDir(), path.resolve(projectDir(), w.file))))].filter((f) => f && !f.startsWith(".."));
        if (files.length) {
          autoInstallUiTools(ctx.config()); // the next check has them, if this one doesn't yet
          const lint = await runUiLint({ root: projectDir(), files, config: ctx.config() }).catch(() => null);
          const bad = (lint?.findings || []).filter((f) => f.severity === "error" && !exc.some((e) => e.rule === f.rule));
          if (bad.length)
            return text(`Can't pass with UI lint errors:\n- ${bad.slice(0, 12).map((f) => `${f.file ? `${f.file}:${f.line ?? 1} ` : ""}[${f.rule}] ${f.message} (fix: ${f.fix})`).join("\n- ")}\nFix them and run fitcheck_done again, or record an exception per rule: fitcheck_done({ exceptions: [{ rule, why }] }).`, true);
        }
      }
      if (verdict === "pass" && blockers.length && !acceptedByUser)
        return text(`Can't pass with measured blockers:\n- ${blockers.join("\n- ")}\nFix them (drip_guide type / layout), fitcheck_shot again, then record the verdict.`, true);
      // The director can't overrule the critic with its own scores: after a REVISE or REJECT on the build, only a new
      // critic round or the user's choice ships it.
      const lastCritic = (t0?.critic?.records || []).filter((r) => r.kind === "build").at(-1);
      if (verdict === "pass" && lastCritic && lastCritic.verdict !== "pass" && !acceptedByUser)
        return text(
          `The critic's last word on this build was ${String(lastCritic.verdict).toUpperCase()} ("${lastCritic.worst || lastCritic.summary || ""}"). Your own pass doesn't overrule it. ` +
            'Fix what it listed, then ask the user with AskUserQuestion: "Ship with these open points" (list what is still open) or "One more critic round" (critic_prepare with extraRound: true). ' +
            "Record acceptedByUser: true only when the user chose to ship.",
          true,
        );
      const pass = verdict === "pass" && !low.length;
      const st = updateState((s) => {
        if (!s.task) return;
        s.task.fitcheck.score = Object.entries(scores).map(([k, v]) => `${k} ${v}`).join(", ");
        if (acceptedByUser) (s.task.critic ||= { runs: [], records: [] }).shipAt = new Date().toISOString();
        if (exc.length) s.task.fitcheck.exceptions = exc; // the critic reads these
        if (pass || acceptedByUser) {
          s.task.fitcheck.doneAt = new Date().toISOString();
          s.task.fitcheck.doneRev = artifactRev(s.task);
        }
      });
      if (!st.task) return text("No Drip task is active.", true);
      if (pass) return text("Fit check passed. Polish last (drip_guide polish), then drip_end when the work is done.");
      if (acceptedByUser) return text(`Recorded as shipped with known gaps: ${fixes.join("; ")}.`);
      return text(`Not passing yet${low.length ? ` (below 4: ${low.map(([k, v]) => `${k} ${v}`).join(", ")})` : ""}. Fix: ${fixes.join("; ") || "name what is wrong"}. Then fitcheck_shot again and record a new verdict.`, true);
    }),
  );
}
