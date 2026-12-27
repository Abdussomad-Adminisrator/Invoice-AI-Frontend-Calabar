# Invoice AI accuracy test

This checks two things and compares each with a simple keyword search:

1. **Routing:** does the app know when a question needs the business's saved records?
2. **Report choice:** does Gemini pick the right report, and the right dates, for the question?

The scripts read the app's real routing code, AI instructions and report list, so they measure what is in this repository.

## Run it

From the `publish-frontend` folder, with Node 22 or newer. No install is needed.

```
node --test evaluation/scoring.test.mjs
node evaluation/run-routing.mjs
```

The Gemini part needs your own API key from Google AI Studio, set only in your terminal. Never save the key in a file or commit it.

```
$env:GEMINI_API_KEY = Read-Host "Gemini key"
node evaluation/run-gemini.mjs --limit=5
node evaluation/run-gemini.mjs
```

## Data

139 made-up questions in `questions.mjs`. They include short, misspelled and Nigerian Pidgin questions. "Today" is fixed at 27 December 2026. No real customer or business data is used.

| Set | Questions | Used for |
|---|---|---|
| Practice (`dev`) | 24 | Building the fix |
| Test (`test`) | 75 | First measurement, before the fix |
| New (`fresh`) | 40 | Checking the fix. Written before the fix was coded |

Each set was labelled before any system was run on it. Where two reports are both fair answers, either one is accepted. The keyword search was written once and not adjusted afterwards.

## Results: routing (27 December 2026)

The first test showed that the app often missed questions about the user's own records, so the routing code was rewritten. `router-before-fix.mjs` keeps the old version for comparison.

| Correct answers | Practice (24) | Test (75) | New (40) |
|---|---|---|---|
| **Invoice AI after the fix** | 24 (100%) | **68 (90.7%)** | **34 (85.0%)** |
| Invoice AI before the fix | 14 (58.3%) | 51 (68.0%) | 24 (60.0%) |
| Keyword search | 15 (62.5%) | 43 (57.3%) | 19 (47.5%) |
| Always check records | 14 (58.3%) | 45 (60.0%) | 20 (50.0%) |

On the new questions the 95% range is 70.9% to 92.9% after the fix and 44.6% to 73.7% before it. Missed lookups fell from 8 to 4, and needless lookups from 8 to 2. A missed lookup is the worse mistake: the user asks about their own money and gets a general answer instead of their records.

The practice score only shows the fix does what it was built to do. It is not a measure of accuracy.

**Still wrong:** very informal questions ("how market this month"), questions with no money word ("Give me a summary of December"), and some general questions that mention bills or invoices ("Who invented the invoice?"). These were left unfixed on purpose, because fixing the exact test questions would make the score meaningless.

## Results: report choice

The keyword search picks the right report for 31 of the 45 held-back questions that need one (68.9%, 95% range 54.3% to 80.5%).

**Gemini has not been run yet.** Its result belongs here once `run-gemini.mjs` has been run with a real key.

## Limits and risks

- The questions, labels and keyword search were written with an AI coding assistant, not collected from real users. Real questions may score differently.
- The same assistant wrote the questions and the fix, and had seen all the questions by then. This makes the after-fix scores likely to be somewhat optimistic. Questions from real business owners would be a fairer check.
- These are small tests, so small differences may be chance.
- The report test covers only the first step: which report and dates are chosen. It does not check the wording of the final answer.
- It calls Gemini directly with the app's instructions. The live app goes through Firebase and can fall back to another model.
- Gemini can answer differently each time, so scores may move between runs.
- Users should check important figures against their invoices, bills and bank records before acting on them.
