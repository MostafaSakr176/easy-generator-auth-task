import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

function trimString(value: unknown): unknown {
  return typeof value === 'string' ? value.trim() : value;
}

export class CreateNoteDto {
  @ApiProperty({ example: 'Grocery list', maxLength: 120 })
  @Transform(({ value }) => trimString(value))
  @IsString({ message: 'Title must be a string' })
  @MinLength(1, { message: 'Title is required' })
  @MaxLength(120, { message: 'Title must be at most 120 characters' })
  title!: string;

  @ApiProperty({ example: 'Milk, bread, and coffee.', maxLength: 4000 })
  @Transform(({ value }) => trimString(value))
  @IsString({ message: 'Body must be a string' })
  @MinLength(1, { message: 'Body is required' })
  @MaxLength(4000, { message: 'Body must be at most 4000 characters' })
  body!: string;
}

export class UpdateNoteDto {
  @ApiPropertyOptional({ example: 'Grocery list', maxLength: 120 })
  @Transform(({ value }) => trimString(value))
  @IsOptional()
  @IsString({ message: 'Title must be a string' })
  @MinLength(1, { message: 'Title is required' })
  @MaxLength(120, { message: 'Title must be at most 120 characters' })
  title?: string;

  @ApiPropertyOptional({ example: 'Milk, bread, and coffee.', maxLength: 4000 })
  @Transform(({ value }) => trimString(value))
  @IsOptional()
  @IsString({ message: 'Body must be a string' })
  @MinLength(1, { message: 'Body is required' })
  @MaxLength(4000, { message: 'Body must be at most 4000 characters' })
  body?: string;
}
