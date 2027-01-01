import type { AnalyzedRequirement } from "../llm/gemini.service";

export function isQuoteInSource(sourceText: string, quote: string | null | undefined): boolean {
  const trimmedQuote = quote?.trim() ?? "";
  if (!trimmedQuote) return false;
  const normalizedSource = sourceText.replace(/\s+/g, " ");
  const normalizedQuote = trimmedQuote.replace(/\s+/g, " ");
  return sourceText.includes(trimmedQuote) || normalizedSource.includes(normalizedQuote);
}

export function verifyQuotesAgainstSource(
  sourceText: string,
  requirements: AnalyzedRequirement[]
): AnalyzedRequirement[] {
  return requirements.map((item) => {
    if (item.group !== "confirmed") {
      return item;
    }

    if (!isQuoteInSource(sourceText, item.sourceQuote)) {
      return {
        ...item,
        group: "unclear",
        detail: `${item.detail} (Downgraded from Confirmed: quote not verified in source.)`,
      };
    }

    return item;
  });
}