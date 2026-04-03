import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateExpenseDto {
  @ApiProperty({
    description: 'Natural language expense description',
    example: 'Spent 850 on lunch with client at Taj Hotel',
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(500)
  input: string;
}
