// Labelled questions for the Invoice AI accuracy test. All questions are synthetic: no real user wrote them.
// Labels were fixed BEFORE any system was run on them.
//   records: true  -> the answer needs this business's saved records
//   records: false -> general question, must NOT be treated as a lookup
//   tools: acceptable tools. Any one of them counts as correct (some questions have two fair answers).
//   dates: expected period when the question names one (today is fixed at 2026-12-27)
// "dev" may be used to improve the app. "test" is held back and only used for reporting.
export const TODAY = "2026-12-27";

const FIN = "get_financial_summary", YEAR = "get_year_comparison", EXP = "get_expense_report";
const RECV = "get_receivables_aging", PAY = "get_payables_aging", CASH = "get_cash_flow_forecast";
const OUTLOOK = "get_profit_outlook", OVER = "list_overdue_invoices", BILLS = "list_bills_due";
const r = (q, tools, dates) => ({ q, records: true, tools, ...(dates ? { dates } : {}) });
const g = q => ({ q, records: false, tools: [] });
const month = { from: "2026-12-01" }, nov = { from: "2026-11-01", to: "2026-11-30" };

const dev = [
  r("Who has not paid me yet?", [RECV, OVER]),
  r("Show me late invoices", [OVER]),
  r("How much profit did I make this month?", [FIN], month),
  r("What did I spend in November?", [EXP, FIN], nov),
  r("Which suppliers am I owing?", [PAY, BILLS]),
  r("Bills I need to settle this week", [BILLS, PAY]),
  r("Am I doing better than last year?", [YEAR]),
  r("What will my profit look like next month?", [OUTLOOK]),
  r("Will I have enough cash in the next 30 days?", [CASH]),
  r("abeg who dey owe me", [RECV, OVER]),
  r("Did we lose money this month", [FIN], month),
  r("top suppliers by spending", [EXP]),
  r("customers wey never pay", [RECV, OVER]),
  r("total sales so far this month", [FIN], month),
  g("What does net 30 mean?"),
  g("Difference between an invoice and a receipt"),
  g("How do I ask a customer politely to pay?"),
  g("Is a payment screenshot proof that money arrived?"),
  g("What is profit margin?"),
  g("Write a short payment reminder message"),
  g("Good morning"),
  g("Why should a small business keep records?"),
  g("How can I reduce my expenses?"),
  g("What should an invoice contain?")
];

const test = [
  // Money customers owe
  r("Who still owes me?", [RECV, OVER]),
  r("Which client owes the most?", [RECV]),
  r("How much are people owing me altogether?", [RECV]),
  r("who never pay me", [RECV, OVER]),
  r("Anybody with unpaid balance?", [RECV, OVER]),
  r("How old are the debts customers have with me?", [RECV]),
  r("Who should I call first to collect my money?", [RECV, OVER]),
  r("custmers owing me", [RECV, OVER]),
  // Overdue invoices
  r("List invoices that have passed their due date", [OVER]),
  r("Any overdue invoices?", [OVER]),
  r("Which invoices are late and by who?", [OVER]),
  r("Do I have anything past due from customers?", [OVER, RECV]),
  r("overdue invoises pls", [OVER]),
  // Profit, income, summary
  r("Am I making profit this month?", [FIN], month),
  r("What was my income in November?", [FIN], nov),
  r("Is my spending more than what is coming in?", [FIN]),
  r("How did the business perform last month?", [FIN], nov),
  r("How much did I make in October 2026?", [FIN], { from: "2026-10-01", to: "2026-10-31" }),
  r("Give me income and expenses for the third quarter", [FIN], { from: "2026-07-01", to: "2026-09-30" }),
  r("we dey gain or lose this month?", [FIN], month),
  r("Revenue from 1 to 15 December", [FIN], { from: "2026-12-01", to: "2026-12-15" }),
  // Year comparison
  r("Compare this year with last year", [YEAR]),
  r("Has my income grown since 2025?", [YEAR]),
  r("Are we up or down from last year?", [YEAR]),
  r("How does 2026 look against 2025?", [YEAR]),
  // Expenses
  r("Where is most of my money going?", [EXP]),
  r("Which supplier do I spend the most on?", [EXP]),
  r("How much tax did we pay suppliers last month?", [EXP], nov),
  r("Break down my expenses for November", [EXP, FIN], nov),
  r("What have I paid vendors since October?", [EXP], { from: "2026-10-01" }),
  // Money owed to suppliers
  r("How much do I owe suppliers?", [PAY]),
  r("Who am I owing?", [PAY]),
  r("Which vendor do I owe the most?", [PAY]),
  r("What is my total debt to suppliers right now?", [PAY]),
  // Bills due
  r("What bills are due soon?", [BILLS, PAY]),
  r("Show bills due by 10 January", [BILLS], { dueBy: "2027-01-10" }),
  r("Anything I must pay before the year ends?", [BILLS], { dueBy: "2026-12-31" }),
  r("Do I have unpaid bills?", [BILLS, PAY]),
  // Cash flow forecast
  r("How much cash should I expect next month?", [CASH]),
  r("What is coming in and going out over the next 30 days?", [CASH]),
  r("Will I be able to cover my bills with what customers owe?", [CASH, RECV, PAY]),
  r("cash forecast", [CASH]),
  // Profit outlook
  r("Predict next month's profit", [OUTLOOK]),
  r("Am I likely to make a profit in January?", [OUTLOOK]),
  r("Estimate what I will gain next month", [OUTLOOK]),
  // General questions, many deliberately containing business words
  g("What is a supplier bill?"),
  g("What does overdue mean?"),
  g("How do I calculate profit?"),
  g("Explain accounts receivable like I am ten"),
  g("What is the difference between cash flow and profit?"),
  g("How can I get customers to pay on time?"),
  g("Should I charge a late fee on invoices?"),
  g("Tips for managing money in a small business"),
  g("How do I spot a fake payment alert?"),
  g("Write a thank you message to a customer who paid"),
  g("Draft a polite reminder for an unpaid invoice"),
  g("What are good payment terms for a tailor?"),
  g("Can invoices be sent by WhatsApp?"),
  g("Why is cash flow important?"),
  g("What is VAT?"),
  g("Is it better to rent or buy a sewing machine?"),
  g("Meaning of balance due"),
  g("Give me ideas to increase my sales"),
  g("How should I price a wedding dress?"),
  g("What counts as a business expense?"),
  g("Can I write an invoice without a registered business?"),
  g("Hello, who are you?"),
  g("Thanks, that helps"),
  g("What can you do?"),
  g("How do banks decide who gets a loan?"),
  g("Suggest a name for my fashion shop"),
  g("wetin be invoice"),
  g("What is a good profit margin for a food business?"),
  g("How often should I send payment reminders?"),
  g("Translate 'your invoice is ready' to French")
];

// Written after the first run but BEFORE the routing fix, to check the fix on questions it was not built from.
const fresh = [
  r("Has Mrs Bassey paid her invoice?", [RECV, OVER]),
  r("What is my best month this year?", [FIN]),
  r("Did I earn more in November than October?", [FIN]),
  r("Is anybody owing us from last month?", [RECV, OVER]),
  r("how market this month", [FIN], month),
  r("Did I overspend last month?", [FIN, EXP], nov),
  r("Which bills have I not paid?", [BILLS, PAY]),
  r("Am I in debt to any supplier?", [PAY, BILLS]),
  r("Give me a summary of December", [FIN], month),
  r("What did we take in last week?", [FIN], { from: "2026-12-14", to: "2026-12-20" }),
  r("Who are my biggest debtors?", [RECV]),
  r("Is the business growing compared to 2025?", [YEAR]),
  r("Can I afford my bills in January?", [CASH, BILLS, PAY]),
  r("Total amount customers have not paid", [RECV]),
  r("When is my next bill due?", [BILLS, PAY]),
  r("Have expenses gone up this year?", [YEAR, EXP, FIN]),
  r("na who still hold my money", [RECV, OVER]),
  r("What do I need to pay suppliers this month?", [BILLS, PAY]),
  r("Will I make a loss next month?", [OUTLOOK]),
  r("How many invoices are overdue?", [OVER]),
  g("What is a credit note?"),
  g("How do I handle a customer who refuses to pay?"),
  g("Why do suppliers ask for a deposit?"),
  g("Write a message telling customers my prices have changed"),
  g("What is the best way to track expenses?"),
  g("Does a receipt need a signature?"),
  g("Should I accept part payment from customers?"),
  g("Explain profit and loss in simple words"),
  g("What happens if I pay a bill late?"),
  g("Is cash better than bank transfer for a small shop?"),
  g("Difference between income and revenue"),
  g("How long should I keep old invoices?"),
  g("Create a caption for my new shoe collection"),
  g("What is a fair deposit to ask for?"),
  g("How do I start a bakery with little money?"),
  g("Who invented the invoice?"),
  g("Good evening, how are you?"),
  g("How do I tell a customer the payment failed?"),
  g("What questions should I ask a new supplier?"),
  g("Are digital receipts legal?")
];

export const questions = [
  ...dev.map((item, i) => ({ id: `D${String(i + 1).padStart(2, "0")}`, split: "dev", ...item })),
  ...test.map((item, i) => ({ id: `T${String(i + 1).padStart(2, "0")}`, split: "test", ...item })),
  ...fresh.map((item, i) => ({ id: `F${String(i + 1).padStart(2, "0")}`, split: "fresh", ...item }))
];
