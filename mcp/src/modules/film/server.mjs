// The film server: the film's folder served on 127.0.0.1 (the viewer polls film.json) plus the Reel's download:
// POST /render renders the story to an MP4 (render.mjs), GET /render reports the progress, POST /open-folder shows the
// file. The calls that act need the server's token (the viewer reads it from ?k=) and a same-origin request, so another
// local page can't start a render.
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { openInBrowser } from "../../core/localpage.mjs";
import { findFfmpeg, renderReel } from "./render.mjs";

const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".avif": "image/avif", ".gif": "image/gif",
  ".ico": "image/x-icon", ".woff2": "font/woff2", ".woff": "font/woff", ".mp4": "video/mp4", ".webm": "video/webm", ".txt": "text/plain; charset=utf-8",
};

const servers = new Map(); // film dir -> Promise<server>

function make(dir) {
  const token = crypto.randomBytes(16).toString("hex");
  const srv = { dir, token, base: "", job: null, hooks: {}, close: () => {} };

  /** Start (or join) the render. Resolves with the finished job. */
  srv.render = (opts = {}) => {
    if (srv.job?.state === "rendering") return srv.job.promise;
    const job = { id: crypto.randomBytes(4).toString("hex"), state: "rendering", pct: 0, startedAt: Date.now() };
    srv.job = job;
    job.promise = (async () => {
      try {
        srv.hooks.prepare?.();
        const r = await renderReel({
          dir,
          viewerUrl: `${srv.base}/index.html`,
          config: srv.hooks.config?.(),
          saveToDownloads: srv.hooks.saveToDownloads ? srv.hooks.saveToDownloads() : true,
          onProgress: (p) => (job.pct = p),
          ...opts,
        });
        Object.assign(job, { state: "done", pct: 1, file: r.file, name: path.basename(r.file), downloaded: r.downloaded, seconds: r.seconds, frames: r.frames, log: r.log });
      } catch (e) {
        Object.assign(job, { state: "error", error: e.message || String(e), code: e.code || null });
      }
      return job;
    })();
    return job.promise;
  };
  const view = (j) => (j ? { id: j.id, state: j.state, pct: +j.pct.toFixed(3), file: j.file, name: j.name, downloaded: j.downloaded, error: j.error, code: j.code } : { state: "idle" });

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, "http://x");
    const json = (code, body) => res.writeHead(code, { "content-type": "application/json", "cache-control": "no-store" }).end(JSON.stringify(body));
    if (url.pathname === "/render" || url.pathname === "/open-folder") {
      const origin = req.headers.origin;
      const ok = (req.headers["x-drip-token"] || url.searchParams.get("k")) === token && (!origin || origin === srv.base);
      if (!ok) return json(403, { error: "forbidden" });
      if (url.pathname === "/open-folder") {
        if (req.method !== "POST" || srv.job?.state !== "done") return json(409, { error: "nothing rendered yet" });
        return json(200, { opened: openInBrowser(path.dirname(srv.job.file)) });
      }
      if (req.method === "GET") return json(200, view(srv.job));
      if (req.method !== "POST") return json(405, { error: "method" });
      if (!findFfmpeg()) return json(501, { error: "no-ffmpeg" });
      srv.render();
      return json(202, view(srv.job));
    }
    if (req.method !== "GET" && req.method !== "HEAD") return res.writeHead(405).end();
    const rel = decodeURIComponent(url.pathname);
    const file = path.join(dir, rel);
    if (!file.startsWith(dir)) return res.writeHead(403).end();
    let target = file;
    try {
      if (fs.statSync(target).isDirectory()) target = path.join(target, "index.html");
    } catch {
      /* 404 below */
    }
    fs.readFile(target, (err, buf) => {
      if (err) return res.writeHead(404, { "content-type": "text/plain" }).end(`Not found: ${rel}`);
      res.writeHead(200, { "content-type": TYPES[path.extname(target).toLowerCase()] || "application/octet-stream", "cache-control": "no-store" }).end(buf);
    });
  });
  server.unref();
  srv.close = () => server.close();
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      srv.base = `http://127.0.0.1:${server.address().port}`;
      resolve(srv);
    });
  });
}

/** Serve a film folder: { base, token, url (the viewer, with the token), render(), job, ... }. One server per folder; the
 *  hooks { prepare() (rebuild film.json), config(), saveToDownloads() } of the latest call win. */
export async function serveFilm(dir, hooks = {}) {
  const root = path.resolve(dir);
  if (!servers.has(root)) {
    const p = make(root);
    p.catch(() => servers.delete(root));
    servers.set(root, p);
  }
  const srv = await servers.get(root);
  srv.hooks = { ...srv.hooks, ...hooks };
  srv.url = `${srv.base}/index.html?k=${srv.token}`;
  return srv;
}
