// drip_start mode "art": vector illustration (team scenes, spot art, heroes, empty states) and drawn icon sets.
// Its own short loop: brief, Muse and references, three thumbnails on one sheet, you pick one, the piece is built in
// code, linted, sheeted, the critic once, exported. No page gates: the art is SVG built by a script, not a UI file.
import { criticOn } from "../../core/config.mjs";
import { readGuide } from "../../core/guides.mjs";
import { buildTaskMemory } from "../../core/project.mjs";
import { text } from "../../core/result.mjs";
import { newTask, otherTasks, updateState } from "../../core/state.mjs";
import { projectDir } from "../../core/paths.mjs";
import { warmBrowser } from "../../core/browser.mjs";

export const ICON_WORDS = /\b(icons?|icon ?set|glyphs?|pictograms?)\b/i;

export function startArt({ task, pk = [], memory, ctx }) {
  const icons = ICON_WORDS.test(task) && !/\b(illustration|scene|vector art|spot art)\b/i.test(task);
  const topic = icons ? "icons/draw-icons" : "art";
  const t = newTask({ title: task, size: "quick", surface: "brand", guides: [topic], mode: "art", packs: pk });
  t.loop = "art";
  t.art = { kind: icons ? "icons" : "art" };
  t.brief = { what: task, audience: "", job: "", feel: [], ambition: "bold", assumed: true, at: new Date().toISOString() };
  t.noAsk = /\b(don'?t ask|no questions|just do it|decide for me|without asking|surprise me)\b/i.test(task);
  if (memory !== "fresh") t.memory = buildTaskMemory({ taskText: task, mode: memory });
  const guide = readGuide(topic);
  if (guide) t.guidesRead.push(topic);
  updateState((st) => {
    if (st.task) st.history.push({ ...st.task, endedAt: new Date().toISOString(), endedBy: "new task" });
    st.task = t;
  });
  warmBrowser(ctx.config());
  const others = otherTasks();
  const head = icons
    ? `Drip Icons task started (task id ${t.id}): a custom icon set drawn in code (the draw-icons method), judged on sheets.`
    : `Drip Art task started (task id ${t.id}): vector illustration built in code as clean SVG (a seeded script writes the file), judged on sheets.`;
  const steps = icons
    ? "FIRST CALLS:\n" +
      "1. Read ICONS.md at the project root if it exists (it is the spec), and list the icons the product shows now (step 1 of the guide below). Show the user the list and its count before drawing a full set.\n" +
      "2. Find the style (ICONS.md, then the project's own icons, then the request; drip_guide icons/icon-styles for the ten styles), and settle the traits table before the first path.\n" +
      "3. Draw in code from computed geometry (currentColor only), then art_sheet({ files, sizes: [16, 24, 32], fill: true }) and art_lint each file. Show 3-4 candidates in the real UI before the full set.\n" +
      "4. Integrate, keep ICONS.md current, drip_end.\n"
    : "FIRST CALLS (one message where you can):\n" +
      "1. Brief in a line: what the art is for, the sizes, where it sits. Decide the family and palette yourself (the brand's palette when it has one) and state them in one line; don't ask the user to pick.\n" +
      '2. The Muse and 3 references of the chosen family: refs_search with the family words ("flat geometric team illustration", "swirl line art", ...), refs_view the best; name what you take from each in your own words, never trace.\n' +
      "3. Three thumbnail concepts (300x200, composition only) on ONE art_sheet. Pick the strongest yourself, show the sheet and say which; the user can switch.\n" +
      `4. Build the piece in code: art/src/<name>.mjs (seeded) writes the SVG; shared palette, figures and props in art/src/kit.mjs; ART.md at the project root is the living spec. art_lint, art_sheet full size and 25% on light and dark, ${criticOn(ctx.config()) ? "the critic once, " : ""}art_export.\n`;
  return text(
    `${head}\nWORKING FOLDER: ${projectDir()}.\n` +
      (others.length ? `Other sessions are working on Drip tasks in this folder (${others.map((o) => `"${o.title}"`).join(", ")}): never touch them.\n` : "") +
      (t.noAsk ? "The user said not to ask: decide the family, sizes and palette from the request and state them in one line.\n" : "") +
      `\n${steps}\n` +
      "Tools: art_sheet (contact sheet), art_lint (SVG rules), art_export (SVGO + WebP/PNG). They are in the core tool list. Before any SVG: drip_book (muse, idea, signature, refuse list) is required by the Book gate; then the sheet and the lint are the checks.\n" +
      "TALK: decisions first, 3-6 short lines per message; show the sheet instead of describing it; one question at a time with buttons; never paste tool output.\n\n" +
      (guide ? `=================== GUIDE: ${topic} ===================\n${guide}` : ""),
  );
}
