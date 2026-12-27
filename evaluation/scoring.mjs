export function routerScore(items, predict) {
  const wrong = [];
  let missed = 0, falseLookups = 0;
  for (const item of items) {
    if (predict(item.q) === item.records) continue;
    wrong.push(item);
    if (item.records) missed += 1; else falseLookups += 1;
  }
  return { total: items.length, correct: items.length - wrong.length, missed, falseLookups, wrong };
}

// 95% Wilson interval: shows how much a small test could be off by chance.
export function interval(correct, total) {
  if (!total) return [0, 0];
  const z = 1.96, p = correct / total, d = 1 + z * z / total;
  const middle = (p + z * z / (2 * total)) / d;
  const spread = z * Math.sqrt(p * (1 - p) / total + z * z / (4 * total * total)) / d;
  return [middle - spread, middle + spread];
}

export const percent = value => `${(value * 100).toFixed(1)}%`;
export function show(correct, total) {
  const [low, high] = interval(correct, total);
  return `${correct}/${total} = ${percent(correct / total)} (95% range ${percent(low)} to ${percent(high)})`;
}

// Correct = at least one acceptable tool was called and nothing unrelated was called.
export function toolCorrect(item, calledNames) {
  if (!item.records) return calledNames.length === 0;
  return calledNames.length > 0 && calledNames.every(name => item.tools.includes(name));
}

// Every date we expected must be passed. A missing end date is fine because tools default to today.
export function datesCorrect(item, calls) {
  if (!item.dates) return null;
  return calls.some(call => item.tools.includes(call.name) &&
    Object.entries(item.dates).every(([key, value]) => call.args?.[key] === value));
}
