import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { AiService } from '../ai/ai.service';
import { isParseError } from '../ai/interfaces/parsed-expense.interface';
import { ExpenseResponseDto } from './dto/expense-response.dto';
import { ExpensesRepository } from './expenses.repository';

@Injectable()
export class ExpensesService {
  constructor(
    private readonly expensesRepository: ExpensesRepository,
    private readonly aiService: AiService,
  ) {}

  async createFromNaturalLanguage(input: string): Promise<ExpenseResponseDto> {
    const parsed = await this.aiService.parseExpense(input);

    if (isParseError(parsed)) {
      throw new BadRequestException(parsed.error);
    }

    const expense = await this.expensesRepository.create({
      ...parsed,
      originalInput: input,
    });

    return ExpenseResponseDto.fromEntity(expense);
  }

  async findAll(): Promise<ExpenseResponseDto[]> {
    const expenses = await this.expensesRepository.findAll();
    return expenses.map((e) => ExpenseResponseDto.fromEntity(e));
  }

  async delete(id: number): Promise<void> {
    const expense = await this.expensesRepository.findById(id);
    if (!expense) {
      throw new NotFoundException(`Expense with id ${id} not found`);
    }
    await this.expensesRepository.delete(id);
  }
}
