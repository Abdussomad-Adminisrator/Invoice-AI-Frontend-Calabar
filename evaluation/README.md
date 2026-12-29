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

199 made-up questions in `questions.mjs`. They include short, misspelled and Nigerian Pidgin questions. "Today" is fixed at 27 December 2026. No real customer or business data is used.

| Set | Questions | Used for |
|---|---|---|
| Practice (`dev`) | 24 | Building the fix |
| Test (`test`) | 75 | First measurement, before the fix |
| New (`fresh`) | 40 | Checking the first fix. Written before it was coded |
| Later (`final`) | 60 | A second check of the first fix, written on 29 December |

Each set was labelled before any system was run on it. Where two reports are both fair answers, either one is accepted. The keyword search was written once and not adjusted afterwards.

## Results: routing

The first test showed that the app often missed questions about the user's own records, so the routing code was rewritten twice. `router-before-fix.mjs` keeps the original.

| Correct answers | Practice (24) | Test (75) | New (40) | Later (60) |
|---|---|---|---|---|
| **Invoice AI now** (29 December) | 24 | 75 | 40 | 60 |
| After the first fix (27 December) | 24 | 68 | 34 | 42 |
| Original app | 14 | 51 | 24 | 28 |
| Keyword search | 15 | 43 | 19 | 27 |
| Always check records | 14 | 45 | 20 | 30 |

**How to read this:** the current version passes all 199 questions, but it was improved using the first three sets, and the last set was written by the same assistant just before the second fix. The 100% shows that known mistakes are fixed. It is not an estimate of accuracy on questions nobody has seen. The first fix's results on the New and Later sets are the best held-back figures: 34 of 40 and 42 of 60.

**What changed in the second fix:** a question now goes to the general assistant only when it is clearly general. Anything unclear goes to the records assistant, which can also answer general questions, so a wrong guess costs much less.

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
