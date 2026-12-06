import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsString, MaxLength, Validate } from 'class-validator';
import { PasswordByteLimitConstraint } from './password.constraints';

export class SignInDto {
  @ApiProperty({ example: 'ada@example.com', format: 'email' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsEmail({ require_tld: true }, { message: 'Email must be a valid email address' })
  @MaxLength(254, { message: 'Email must be at most 254 characters' })
  email!: string;

  @ApiProperty({ example: 'Password1!', description: 'The account password. Complexity is not re-checked at sign-in.' })
  @IsString({ message: 'Password must be a string' })
  @IsNotEmpty({ message: 'Password is required' })
  @Validate(PasswordByteLimitConstraint)
  password!: string;
}
