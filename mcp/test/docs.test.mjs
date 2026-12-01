// docs/SKILL_FORMAT.md carries a generated list of the core tools (mcp/scripts/tool-list.mjs). It must match the registry.
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { CORE } from "../src/core/registry.mjs";
import { DOC, END, START, oneLine, renderToolList, withToolList } from "../scripts/tool-list.mjs";

test("the tool list in SKILL_FORMAT.md is current (run: node scripts/tool-list.mjs)", () => {
  const doc = fs.readFileSync(DOC, "utf8").replace(/\r\n/g, "\n");
  assert.ok(doc.includes(START) && doc.includes(END), "markers present");
  assert.equal(withToolList(doc), doc, "stale: run `node scripts/tool-list.mjs` in mcp/");
});

test("every core tool is listed with a description", () => {
  const lines = renderToolList().split("\n");
  for (const name of CORE) assert.ok(lines.some((l) => l.startsWith(`- \`${name}\`: `) && l.length > name.length + 8), name);
});

test("oneLine takes the first sentence and skips a bare label", () => {
  assert.equal(oneLine("Opens the local page for this task. More detail here."), "Opens the local page for this task.");
  assert.equal(oneLine("Swarm Mode. Returns the prompt."), "Swarm Mode. Returns the prompt.");
});
