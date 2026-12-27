// The simple keyword search Invoice AI is compared with. Written once, before seeing any result.
const BUSINESS_WORDS = /invoice|payment|paid|bill|customer|client|supplier|vendor|money|cash|profit|income|expense|sales|revenue|owe|owing|overdue|debt|balance/i;

export const keywordRouter = question => BUSINESS_WORDS.test(question);

// First matching rule wins, most specific first.
const TOOL_WORDS = [
  ["get_year_comparison", /last year|compare|20\d\d.*20\d\d/i],
  ["get_profit_outlook", /predict|estimate|forecast.*profit|profit.*(?:next|will)/i],
  ["get_cash_flow_forecast", /cash|forecast|30 days/i],
  ["list_overdue_invoices", /overdue|late|past due|unpaid invoice/i],
  ["get_payables_aging", /\bi owe\b|owe suppliers|debt/i],
  ["list_bills_due", /\bbills?\b/i],
  ["get_receivables_aging", /owes?|owing|unpaid|customer|client/i],
  ["get_expense_report", /expense|spend|spent|supplier|vendor/i],
  ["get_financial_summary", /profit|income|revenue|sales|earn|money|made?|gain|lose/i]
];

export const keywordTool = question => TOOL_WORDS.find(([, words]) => words.test(question))?.[0] || null;
