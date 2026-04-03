import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Expense } from '../entities/expense.entity';

export class ExpenseResponseDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 850 })
  amount: number;

  @ApiProperty({ example: 'INR' })
  currency: string;

  @ApiProperty({ example: 'Food & Dining' })
  category: string;

  @ApiProperty({ example: 'Lunch with client' })
  description: string;

  @ApiPropertyOptional({ example: 'Taj Hotel', nullable: true })
  merchant: string | null;

  @ApiProperty({ example: 'Spent 850 on lunch with client at Taj Hotel' })
  originalInput: string;

  @ApiProperty()
  createdAt: Date;

  static fromEntity(entity: Expense): ExpenseResponseDto {
    const dto = new ExpenseResponseDto();
    dto.id = entity.id;
    dto.amount = Number(entity.amount); // decimal columns come back as string from SQLite
    dto.currency = entity.currency;
    dto.category = entity.category;
    dto.description = entity.description;
    dto.merchant = entity.merchant;
    dto.originalInput = entity.originalInput;
    dto.createdAt = entity.createdAt;
    return dto;
  }
}
