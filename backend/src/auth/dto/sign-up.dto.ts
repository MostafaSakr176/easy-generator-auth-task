import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsString, MaxLength, MinLength, Validate } from 'class-validator';
import { PasswordPolicyConstraint } from './password.constraints';

export class SignUpDto {
  @ApiProperty({ example: 'ada@example.com', format: 'email' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsEmail({ require_tld: true }, { message: 'Email must be a valid email address' })
  @MaxLength(254, { message: 'Email must be at most 254 characters' })
  email!: string;

  @ApiProperty({ example: 'Ada Lovelace', minLength: 3, maxLength: 80 })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Name must be a string' })
  @IsNotEmpty({ message: 'Name is required' })
  @MinLength(3, { message: 'Name must be at least 3 characters' })
  @MaxLength(80, { message: 'Name must be at most 80 characters' })
  name!: string;

  @ApiProperty({
    example: 'Password1!',
    description: '8 or more characters, at most 72 bytes, with a letter, a number, and a special character',
    minLength: 8,
    maxLength: 72,
  })
  @IsString({ message: 'Password must be a string' })
  @Validate(PasswordPolicyConstraint)
  password!: string;
}
