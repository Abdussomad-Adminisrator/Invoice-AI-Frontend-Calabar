// The app's routing code before the fix, kept only for the before-and-after comparison.
export function routerBeforeFix(question) {
  const text = String(question || "").toLowerCase();
  const personalMetric = /\b(?:how much|how many|what did i|what have i|what was my)\b.*\b(?:receive|earn|pay|spend|make|owe|paid|cash|money|invoice|bill)\b/.test(text);
  if (personalMetric) return true;
  // Everyday questions about "my" money or business need the records even without words like "invoice".
  const seeksAdvice = /\b(?:what (?:is|are) (?:an?|the)\b|explain|define|how (?:can|could|should|do|would) (?:i|we)|how to|tips?|advice|ideas?)\b/.test(text);
  const ownBusiness = /\b(?:my|our|me|us|this business|this workspace)\b/.test(text);
  const businessTopic = /\b(?:records?|sales|business|financ(?:e|es|ial|ials)|forecast|predict|overdue|owes?|owed|owing|debts?|debtors?|money|transactions?|reports?|earnings|spending|costs?)\b/.test(text);
  if (ownBusiness && businessTopic && !seeksAdvice) return true;
  const record = /\b(?:invoices?|payments?|clients?|customers?|suppliers?|bills?|revenue|income|expenses?|profit|cash flow|balances?|bank statement|receivables?|payables?)\b/.test(text);
  if (!record) return false;
  const personal = /\b(?:my|our|workspace|business records?|this business|for this account)\b/.test(text);
  const lookup = /\b(?:which|show|list|find|check|review|summari[sz]e|compare|total|count|how many|how much|overdue|outstanding|unpaid|pending|received|earned|spent|paid|owed|due)\b/.test(text);
  const period = /\b(?:this|last|current|previous)\s+(?:month|week|quarter|year|period)\b/.test(text);
  const educational = /\b(?:what (?:is|are)|explain|define|how (?:do|does) .{0,50} work|how to|how can i|how do i)\b/.test(text);
  return personal || lookup || period || !educational;
}
