import assert from "node:assert/strict";
import test from "node:test";
import { questions } from "./questions.mjs";
import { loadTools } from "./app.mjs";
import { datesCorrect, interval, routerScore, toolCorrect } from "./scoring.mjs";

test("labels are valid and no question repeats", () => {
  const names = new Set(loadTools().map(tool => tool.name));
  assert.equal(names.size, 9);
  assert.equal(new Set(questions.map(item => item.q.toLowerCase())).size, questions.length);
  for (const item of questions) {
    assert.equal(item.tools.length > 0, item.records, item.id);
    for (const tool of item.tools) assert.ok(names.has(tool), `${item.id} ${tool}`);
  }
});
test("tool scoring rejects missing, unrelated and needless calls", () => {
  const item = { records: true, tools: ["a", "b"] };
  assert.equal(toolCorrect(item, ["a"]), true);
  assert.equal(toolCorrect(item, []), false);
  assert.equal(toolCorrect(item, ["a", "z"]), false);
  assert.equal(toolCorrect({ records: false, tools: [] }, ["a"]), false);
});
test("date scoring needs every expected date", () => {
  const item = { tools: ["a"], dates: { from: "2026-11-01", to: "2026-11-30" } };
  assert.equal(datesCorrect(item, [{ name: "a", args: { from: "2026-11-01", to: "2026-11-30" } }]), true);
  assert.equal(datesCorrect(item, [{ name: "a", args: { from: "2026-11-01" } }]), false);
  assert.equal(datesCorrect({ tools: ["a"] }, []), null);
});
test("router scoring separates the two kinds of mistake", () => {
  const score = routerScore([{ q: "x", records: true }, { q: "y", records: false }], q => q === "y");
  assert.deepEqual([score.correct, score.missed, score.falseLookups], [0, 1, 1]);
  const [low, high] = interval(50, 100);
  assert.ok(Math.abs(low - 0.404) < 0.001 && Math.abs(high - 0.596) < 0.001);
});
