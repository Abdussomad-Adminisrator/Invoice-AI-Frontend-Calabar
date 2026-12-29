// Offline test: does the app know when a question needs the business's records? No key or internet needed.
import { questions } from "./questions.mjs";
import { keywordRouter, keywordTool } from "./baseline.mjs";
import { routerBeforeFix } from "./router-before-fix.mjs";
import { appRouter } from "./app.mjs";
import { routerScore, show, toolCorrect } from "./scoring.mjs";

const wanted = process.argv.includes("--dev") ? ["dev"] : ["dev", "test", "fresh", "final"];
for (const split of wanted) {
  const items = questions.filter(item => item.split === split);
  console.log(`\n=== ${split.toUpperCase()}: ${items.length} questions (${items.filter(i => i.records).length} need records) ===`);
  for (const [name, predict] of [["Invoice AI", appRouter], ["Before the fix", routerBeforeFix], ["Keyword search", keywordRouter], ["Always check records", () => true]]) {
    const score = routerScore(items, predict);
    console.log(`${name.padEnd(21)} ${show(score.correct, score.total)}  missed lookups: ${score.missed}, needless lookups: ${score.falseLookups}`);
    if (name === "Invoice AI" && (split === "dev" || process.argv.includes("--show-test"))) for (const item of score.wrong) console.log(`   wrong ${item.id} [needs records: ${item.records}] ${item.q}`);
  }
  const records = items.filter(item => item.records);
  const right = records.filter(item => toolCorrect(item, [keywordTool(item.q)].filter(Boolean))).length;
  console.log(`Keyword search picks the right report: ${show(right, records.length)}`);
}
