// Drip Reel, the download: the film's story as a 1920x1080 MP4. The viewer's hidden ?render=1 mode composites the window
// at the camera position, the cursors and the title cards in the page; this steps it frame by frame through the shared
// Chrome (the same seek-and-shoot as Drip Motion's capture) and encodes the PNGs with ffmpeg.
import { execFile, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { openPage, withTab, evalJson } from "../../core/browser.mjs";
import { slug } from "../../core/util.mjs";
import { vendoredFfmpeg } from "../motion/renderers.mjs";

export const FPS = 30;
export const REEL_W = 1920;
export const REEL_H = 1080;
/** Seconds the finished card holds at the end of the video. */
export const END_HOLD = 2.5;

let found = null;
/** ffmpeg: DRIP_FFMPEG, the one Drip's setup installed (ffmpeg-static), the same under the real home when DRIP_HOME points
 *  elsewhere, else ffmpeg on PATH. null when there is none. */
export function findFfmpeg() {
  if (found && (found === "ffmpeg" || fs.existsSync(found))) return found;
  found = null;
  const exe = process.platform === "win32" ? "ffmpeg.exe" : "ffmpeg";
  const homeVendor = path.join(os.homedir(), ".drip", "vendor", "node_modules", "ffmpeg-static", exe);
  found = [process.env.DRIP_FFMPEG, vendoredFfmpeg(), homeVendor].filter(Boolean).find((f) => fs.existsSync(f)) || null;
  if (!found) {
    try {
      if (spawnSync("ffmpeg", ["-version"], { windowsHide: true, timeout: 8000 }).status === 0) found = "ffmpeg";
    } catch {
      /* none */
    }
  }
  return found;
}

/** The user's Downloads folder when it exists (DRIP_DOWNLOADS overrides), else null. */
export function downloadsDir() {
  const d = process.env.DRIP_DOWNLOADS || path.join(os.homedir(), "Downloads");
  try {
    return fs.statSync(d).isDirectory() ? d : null;
  } catch {
    return null;
  }
}

/** drip-reel-<page>-<yyyymmdd-hhmm>.mp4 */
export function reelName(film, now = new Date()) {
  const p = (n) => String(n).padStart(2, "0");
  const stamp = `${now.getFullYear()}${p(now.getMonth() + 1)}${p(now.getDate())}-${p(now.getHours())}${p(now.getMinutes())}`;
  const page = slug(path.basename(String(film?.task?.page || "")) || film?.task?.title || "run").slice(0, 40) || "run";
  return `drip-reel-${page}-${stamp}.mp4`;
}

function run(cmd, args, cwd, log) {
  return new Promise((resolve) => {
    execFile(cmd, args, { cwd, windowsHide: true, timeout: 15 * 60e3, maxBuffer: 32 << 20 }, (err, so, se) => {
      try {
        fs.writeFileSync(log, `${cmd} ${args.join(" ")}\n\n${se || ""}${so || ""}`);
      } catch {
        /* the log is a nicety */
      }
      resolve({ ok: !err, err: se || String(err || "") });
    });
  });
}

/** Runs in the page: put the story at time t (window.__drip.seek, which also waits for the pictures it shows to decode),
 *  then wait two animation frames for layout and paint. The same seek-and-shoot as Drip Motion's capture, without its
 *  text-overflow scan (this page is ours). */
const seek = (t) => `(async () => { await window.__drip.seek(${Number(t)}); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); })()`;

/** Seconds and size of an MP4, read from ffmpeg's own banner (no ffprobe needed): { seconds, width, height } or null. */
export async function probeVideo(file, ffmpeg = findFfmpeg()) {
  if (!ffmpeg) return null;
  return new Promise((resolve) => {
    execFile(ffmpeg, ["-hide_banner", "-i", file], { windowsHide: true, timeout: 20000 }, (_e, _so, se) => {
      const d = /Duration: (\d+):(\d+):(\d+(?:\.\d+)?)/.exec(se || "");
      const v = /Video:.*?(\d{3,5})x(\d{3,5})/.exec(se || "");
      resolve(d && v ? { seconds: +d[1] * 3600 + +d[2] * 60 + +d[3], width: +v[1], height: +v[2] } : null);
    });
  });
}

/**
 * Render the film served at `viewerUrl` (the viewer, no query) to an MP4 in `dir`, then copy it to Downloads.
 * Returns { file, downloaded, seconds, frames, log }; throws an Error with code NO_FFMPEG when there is no ffmpeg.
 *  opts: { config, fps, saveToDownloads, onProgress(0..1), name }
 */
export async function renderReel({ dir, viewerUrl, filmFile = "film.json", config, fps = FPS, saveToDownloads = true, onProgress = () => {}, name }) {
  const ffmpeg = findFfmpeg();
  if (!ffmpeg) throw Object.assign(new Error("No ffmpeg found (Drip's setup installs ffmpeg-static; or put ffmpeg on PATH)."), { code: "NO_FFMPEG" });
  const log = path.join(dir, "render.log");
  const shots = path.join(dir, "render-frames");
  fs.rmSync(shots, { recursive: true, force: true });
  fs.mkdirSync(shots, { recursive: true });
  const film = JSON.parse(fs.readFileSync(path.join(dir, filmFile), "utf8"));
  let frames = 0;
  let seconds = 0;
  try {
    await withTab(config, async (tab) => {
      const sep = viewerUrl.includes("?") ? "&" : "?";
      await openPage(tab, `${viewerUrl}${sep}render=1&film=${encodeURIComponent(filmFile)}`, { width: REEL_W, height: REEL_H, settleMs: 300 });
      const info = await evalJson(tab.s, "(async () => { for (let i = 0; i < 100 && !(window.__drip && window.__drip.ready); i++) await new Promise((r) => setTimeout(r, 100)); if (!window.__drip) return null; await window.__drip.ready; return { duration: window.__drip.duration }; })()");
      if (!info || !(info.duration > 0)) throw new Error("The film viewer did not start in render mode.");
      seconds = info.duration;
      frames = Math.max(2, Math.ceil(seconds * fps));
      for (let i = 0; i < frames; i++) {
        await evalJson(tab.s, seek(i / fps));
        const { data } = await tab.s("Page.captureScreenshot", { format: "png", optimizeForSpeed: true, clip: { x: 0, y: 0, width: REEL_W, height: REEL_H, scale: 1 } });
        fs.writeFileSync(path.join(shots, `${String(i).padStart(5, "0")}.png`), Buffer.from(data, "base64"));
        if (i % 5 === 0) onProgress(Math.min(0.92, (i / frames) * 0.92));
      }
    });
    onProgress(0.94);
    const out = path.join(dir, "reel.mp4");
    const r = await run(ffmpeg, ["-y", "-framerate", String(fps), "-i", "%05d.png", "-r", String(fps), "-pix_fmt", "yuv420p", "-c:v", "libx264", "-crf", "20", "-movflags", "+faststart", path.resolve(out)], shots, log);
    if (!r.ok || !fs.existsSync(out)) throw new Error(`ffmpeg failed (see ${log}): ${String(r.err).split("\n").filter(Boolean).slice(-2).join(" | ")}`);
    let file = out;
    let downloaded = false;
    const dl = saveToDownloads ? downloadsDir() : null;
    if (dl) {
      try {
        file = path.join(dl, name || reelName(film));
        fs.copyFileSync(out, file);
        downloaded = true;
      } catch {
        file = out;
      }
    }
    onProgress(1);
    return { file, downloaded, seconds, frames, log };
  } finally {
    fs.rmSync(shots, { recursive: true, force: true });
  }
}
