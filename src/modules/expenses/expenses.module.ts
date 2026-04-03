import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AiModule } from '../ai/ai.module';
import { Expense } from './entities/expense.entity';
import { ExpensesController } from './expenses.controller';
import { ExpensesRepository } from './expenses.repository';
import { ExpensesService } from './expenses.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Expense]),
    AiModule, // provides AiService
  ],
  controllers: [ExpensesController],
  providers: [ExpensesService, ExpensesRepository],
  // Nothing exported — this module is self-contained
})
export class ExpensesModule {}
