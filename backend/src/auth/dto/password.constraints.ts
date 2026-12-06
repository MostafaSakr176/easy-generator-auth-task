import { ValidationArguments, ValidatorConstraint, ValidatorConstraintInterface } from 'class-validator';
import { getPasswordErrors, utf8Length, PASSWORD_MAX_BYTES } from '../password-policy';

@ValidatorConstraint({ name: 'passwordPolicy', async: false })
export class PasswordPolicyConstraint implements ValidatorConstraintInterface {
  validate(value: unknown): boolean {
    return getPasswordErrors(value).length === 0;
  }

  defaultMessage(args: ValidationArguments): string {
    return getPasswordErrors(args.value).join('. ');
  }
}

@ValidatorConstraint({ name: 'passwordByteLimit', async: false })
export class PasswordByteLimitConstraint implements ValidatorConstraintInterface {
  validate(value: unknown): boolean {
    if (typeof value !== 'string') return true;
    return utf8Length(value) <= PASSWORD_MAX_BYTES;
  }

  defaultMessage(): string {
    return 'Password must be at most 72 bytes';
  }
}
