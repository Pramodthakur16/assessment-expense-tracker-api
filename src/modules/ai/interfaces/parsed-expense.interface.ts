export interface ParsedExpense {
  amount: number;
  currency: string;
  category: string;
  description: string;
  merchant: string | null;
}

export interface AiParseError {
  error: string;
  amount: null;
}

export type AiParseResult = ParsedExpense | AiParseError;

export function isParseError(result: AiParseResult): result is AiParseError {
  return (result as AiParseError).amount === null;
}
