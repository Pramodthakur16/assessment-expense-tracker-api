import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Groq from 'groq-sdk';
import { AiParseResult, isParseError, ParsedExpense } from './interfaces/parsed-expense.interface';

const VALID_CATEGORIES = [
  'Food & Dining',
  'Transport',
  'Shopping',
  'Entertainment',
  'Bills & Utilities',
  'Health',
  'Travel',
  'Other',
] as const;

const SYSTEM_PROMPT = `You are an expense parser. Extract expense information from natural language input.

RULES:
1. Extract the amount as a number (no currency symbols)
2. Default currency is INR unless explicitly mentioned (USD, EUR, etc.)
3. Categorize into EXACTLY one of these categories:
   - Food & Dining (restaurants, cafes, food delivery, groceries)
   - Transport (uber, ola, taxi, fuel, parking, metro)
   - Shopping (clothes, electronics, amazon, flipkart)
   - Entertainment (movies, netflix, spotify, games)
   - Bills & Utilities (electricity, water, internet, phone)
   - Health (medicine, doctor, gym, pharmacy)
   - Travel (flights, hotels, trips)
   - Other (anything that doesn't fit above)
4. Description should be a clean summary (not the raw input)
5. Merchant is the company/store name if mentioned, null otherwise

RESPOND ONLY WITH VALID JSON, no other text:
{
  "amount": <number>,
  "currency": "<string>",
  "category": "<string>",
  "description": "<string>",
  "merchant": "<string or null>"
}

If the input is invalid or you cannot extract an amount, respond:
{
  "error": "Could not parse expense. Please include an amount.",
  "amount": null
}`;

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private readonly groq: Groq;
  private readonly model: string;

  constructor(private readonly configService: ConfigService) {
    this.groq = new Groq({
      apiKey: this.configService.get<string>('ai.groqApiKey'),
    });
    this.model = this.configService.get<string>('ai.groqModel', 'llama-3.3-70b-versatile');
  }

  async parseExpense(text: string): Promise<AiParseResult> {
    try {
      const completion = await this.groq.chat.completions.create({
        model: this.model,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: text },
        ],
        temperature: 0.1,
        response_format: { type: 'json_object' },
      });

      const content = completion.choices[0]?.message?.content;
      if (!content) {
        this.logger.warn('Groq returned empty response');
        return { error: 'Could not parse expense. Please include an amount.', amount: null };
      }

      const parsed = JSON.parse(content) as AiParseResult;
      return this.validateAndNormalize(parsed);
    } catch (error) {
      this.logger.error('Groq API call failed', error);
      throw new InternalServerErrorException('AI service temporarily unavailable');
    }
  }

  private validateAndNormalize(parsed: AiParseResult): AiParseResult {
    // Propagate AI-reported parse errors as-is
    if (isParseError(parsed)) {
      return parsed;
    }

    const expense = parsed as ParsedExpense;

    // Validate required numeric amount
    if (typeof expense.amount !== 'number' || expense.amount <= 0) {
      return { error: 'Could not parse expense. Please include an amount.', amount: null };
    }

    // Fallback defaults
    const currency = typeof expense.currency === 'string' ? expense.currency.toUpperCase() : 'INR';
    const category = VALID_CATEGORIES.includes(
      expense.category as (typeof VALID_CATEGORIES)[number],
    )
      ? expense.category
      : 'Other';
    const description =
      typeof expense.description === 'string' && expense.description.trim()
        ? expense.description.trim()
        : 'Expense';
    const merchant =
      typeof expense.merchant === 'string' && expense.merchant.trim()
        ? expense.merchant.trim()
        : null;

    return {
      amount: Math.round(expense.amount * 100) / 100,
      currency,
      category,
      description,
      merchant,
    };
  }
}
