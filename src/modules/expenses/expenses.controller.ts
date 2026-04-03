import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { ExpensesService } from './expenses.service';

@ApiTags('Expenses')
@Controller('expenses')
export class ExpensesController {
  constructor(private readonly expensesService: ExpensesService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Add expense via natural language',
    description: 'Parses free-form text with AI and saves the structured expense.',
  })
  create(@Body() dto: CreateExpenseDto) {
    return this.expensesService.createFromNaturalLanguage(dto.input);
  }

  @Get()
  @ApiOperation({ summary: 'Get all expenses, newest first' })
  findAll() {
    return this.expensesService.findAll();
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete an expense by ID' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.expensesService.delete(id);
  }
}
