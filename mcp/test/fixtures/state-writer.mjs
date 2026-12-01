// One of several sessions-in-one-process-each writing the same project's state.json at the same moment.
// node state-writer.mjs <project> <who> <count>
const [, , project, who, countArg] = process.argv;
process.env.CLAUDE_PROJECT_DIR = project;
const { updateState } = await import("../../src/core/state.mjs");
for (let i = 0; i < Number(countArg || 5); i++) {
  updateState((st) => {
    if (!st.task) return;
    (st.task.marks ||= []).push(`${who}-${i}`);
  }, project);
}
console.log(JSON.stringify({ who, done: true }));
