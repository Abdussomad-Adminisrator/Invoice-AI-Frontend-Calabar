// Reads the REAL app code, so the test always measures what the app ships and never a copy.
import { readFileSync } from "node:fs";

const read = path => readFileSync(new URL(path, import.meta.url), "utf8");

const routerSource = read("../src/firebaseOnDeviceAssistant.js")
  .match(/export function isWorkspaceDataQuestion\(question\) \{[\s\S]*?\r?\n\}/)[0].replace("export ", "");
export const appRouter = new Function(`${routerSource}; return isWorkspaceDataQuestion;`)();

const promptSource = read("../src/firebaseAssistant.js")
  .match(/const assistantSystemInstruction = session => `[\s\S]*?`\.trim\(\);/)[0];
export const systemInstruction = new Function(`${promptSource} return assistantSystemInstruction;`)();

export function loadTools() {
  const source = read("../backend-source/src/Application/Assistant/AssistantTools.cs");
  return [...source.matchAll(/ToolDefinition Definition \{ get; \} = new\(([\s\S]*?)\);\s*\r?\n\s*\r?\n/g)].map(([, body]) => {
    const [head] = body.split(/\r?\n\s*\[/);
    const [name, ...description] = [...head.matchAll(/"([^"]*)"/g)].map(match => match[1]);
    const parameters = [...body.matchAll(/new ToolParameter\("([^"]+)", "([^"]+)", "([^"]+)", (true|false)\)/g)]
      .map(([, parameter, type, text, required]) => ({ name: parameter, type, description: text, required: required === "true" }));
    return { name, description: description.join(""), parameters };
  });
}
