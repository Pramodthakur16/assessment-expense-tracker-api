import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ParsedExpense } from '../ai/interfaces/parsed-expense.interface';
import { Expense } from './entities/expense.entity';

export interface ExpenseInput extends ParsedExpense {
  originalInput: string;
}

@Injectable()
export class ExpensesRepository {
  constructor(
    @InjectRepository(Expense)
    private readonly repository: Repository<Expense>,
  ) {}

  async create(input: ExpenseInput): Promise<Expense> {
    const expense = this.repository.create({
      amount: input.amount,
      currency: input.currency,
      category: input.category,
      description: input.description,
      merchant: input.merchant,
      originalInput: input.originalInput,
    });
    return this.repository.save(expense);
  }

  async findAll(): Promise<Expense[]> {
    return this.repository.find({
      order: { createdAt: 'DESC' },
    });
  }

  async findById(id: number): Promise<Expense | null> {
    return this.repository.findOne({ where: { id } });
  }

  async delete(id: number): Promise<boolean> {
    const result = await this.repository.delete(id);
    return (result.affected ?? 0) > 0;
  }
}
