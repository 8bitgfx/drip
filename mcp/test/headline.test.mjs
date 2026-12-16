// An accented word in the headline is a warning, never a lock.
import "./env.mjs";
import assert from "node:assert/strict";
import test from "node:test";

const { judgeAudit } = await import("../src/core/cdp.mjs");
const { isHard } = await import("../src/modules/fitcheck/index.mjs");

test("an accented word in the headline is a warning, not a blocker", () => {
  const a = { width: 1440, vh: 900, h1: 72, hero: { h1Accent: ['"thumbnail"'], h1Visible: true, h1Inside: true, h1Box: { x: 0, y: 0, w: 800, h: 80 }, navCovers: [], placeholders: [], clipped: [], pic: { w: 900, h: 700 }, h1w: 900 } };
  const { blockers, warnings } = judgeAudit(a, { hero: true });
  assert.ok(!blockers.some((x) => /accented headline/.test(x)), "never blocks");
  const w = warnings.find((x) => /accented headline/.test(x));
  assert.ok(w, warnings.join("\n"));
  assert.ok(!isHard(w));
});
