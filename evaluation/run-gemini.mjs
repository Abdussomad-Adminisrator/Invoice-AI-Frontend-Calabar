// Live test: given a question, does Gemini choose the right report and the right dates?
// Uses the app's own instructions and tool list. Needs YOUR OWN Gemini API key in GEMINI_API_KEY.
// Only the synthetic questions are sent. No customer or business data is used.
//   node evaluation/run-gemini.mjs            held-back test questions
//   node evaluation/run-gemini.mjs --dev      practice questions
//   node evaluation/run-gemini.mjs --limit=5  quick check
//   node evaluation/run-gemini.mjs --resume   continue the last run: keeps every answer, right or wrong,
//                                             and asks only questions that failed or were not reached
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { questions, TODAY } from "./questions.mjs";
import { keywordTool } from "./baseline.mjs";
import { loadTools, systemInstruction } from "./app.mjs";
import { datesCorrect, show, toolCorrect } from "./scoring.mjs";

const key = process.env.GEMINI_API_KEY;
if (!key) { console.error("Set GEMINI_API_KEY first. See evaluation/README.md."); process.exit(1); }
const model = process.env.GEMINI_MODEL || "gemini-3.8-flash";
const split = process.argv.includes("--dev") ? "dev" : "test";
const limit = Number(process.argv.find(arg => arg.startsWith("--limit="))?.split("=")[1]) || Infinity;
const items = questions.filter(item => item.split === split).slice(0, limit);
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

const functionDeclarations = loadTools().map(tool => ({
  name: tool.name,
  description: tool.description,
  ...(tool.parameters.length ? { parameters: {
    type: "OBJECT",
    properties: Object.fromEntries(tool.parameters.map(p => [p.name, { type: p.type, description: p.description }]))
  } } : {})
}));
const system = systemInstruction({
  businessName: "Example Tailoring (test)", userName: "Test User", userRole: "Administrator",
  today: TODAY, baseCurrencyCode: "NGN"
});

async function ask(question) {
  for (let attempt = 1; ; attempt += 1) {
    let status = "network", detail = "";
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        signal: AbortSignal.timeout(60_000),
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: [{ role: "user", parts: [{ text: question }] }],
          tools: [{ functionDeclarations }],
          generationConfig: { temperature: 0.2, maxOutputTokens: 1000 }
        })
      });
      if (response.ok) {
        const candidate = (await response.json()).candidates?.[0];
        const parts = candidate?.content?.parts || [];
        const calls = parts.filter(part => part.functionCall).map(part => ({ name: part.functionCall.name, args: part.functionCall.args || {} }));
        const text = parts.filter(part => part.text && !part.thought).map(part => part.text).join("");
        if (!calls.length && !text) return { error: `empty reply (${candidate?.finishReason || "no candidate"})` };
        return { calls, text };
      }
      status = response.status;
      detail = (await response.text()).slice(0, 200);
    } catch (error) { detail = error.name; }
    const temporary = status === "network" || status === 429 || status >= 500;
    if (!temporary || attempt === 5) return { error: `${status}: ${detail}` };
    await wait(attempt * 8000);
  }
}

mkdirSync(new URL("./results/", import.meta.url), { recursive: true });
const file = new URL(`./results/gemini-${split}.json`, import.meta.url);
const last = process.argv.includes("--resume") && existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null;
if (last && (last.model !== model || last.today !== TODAY)) { console.error("The last run used a different model or date. Run again without --resume."); process.exit(1); }
const kept = new Map((last?.results || []).filter(result => !result.error).map(result => [result.id, result]));
if (last) console.log(`Keeping ${kept.size} earlier answers.`);
const save = list => writeFileSync(file, JSON.stringify({ model, split, ranAt: new Date().toISOString(), today: TODAY, results: list }, null, 2));

const results = [];
for (const item of items) {
  if (kept.has(item.id)) { results.push(kept.get(item.id)); continue; }
  const reply = await ask(item.q);
  const names = reply.calls?.map(call => call.name) || [];
  results.push({
    id: item.id, question: item.q, expected: item.tools, called: reply.calls || [], error: reply.error,
    correct: !reply.error && toolCorrect(item, names),
    datesCorrect: reply.error ? null : datesCorrect(item, reply.calls),
    keywordCorrect: toolCorrect(item, [keywordTool(item.q)].filter(Boolean))
  });
  console.log(`${item.id} ${reply.error ? "ERROR " + reply.error : results.at(-1).correct ? "ok" : "WRONG -> " + (names.join(", ") || "no report")}`);
  if (results.length === 1 && /^(400|401|403|404)/.test(reply.error || "")) { console.error("Stopped: check the key and model name."); process.exit(1); }
  // Saved after every question. Earlier answers not reached yet stay in the file.
  const done = new Set(results.map(result => result.id));
  save([...results, ...[...kept.values()].filter(result => !done.has(result.id))]);
  await wait(4500);
}

// Failed calls are left out of the score and always reported, never quietly counted as right or wrong.
const scored = results.filter(result => !result.error);
const needs = id => questions.find(item => item.id === id).records;
const line = (label, list, field) => list.length && console.log(`${label.padEnd(38)} ${show(list.filter(result => result[field]).length, list.length)}`);
console.log(`\nModel ${model}, ${split} questions, ${scored.length} scored, ${results.length - scored.length} failed calls`);
for (const [group, list] of [["All questions", scored], ["Needs a report", scored.filter(x => needs(x.id))], ["General questions", scored.filter(x => !needs(x.id))]]) {
  line(`${group}: Gemini`, list, "correct");
  line(`${group}: keyword search`, list, "keywordCorrect");
}
line("Correct dates: Gemini", scored.filter(result => result.datesCorrect !== null), "datesCorrect");

console.log("Saved evaluation/results/" + file.pathname.split("/").pop());
