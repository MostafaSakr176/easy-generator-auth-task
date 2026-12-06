import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';
import { CreateUserInput, PublicUser, UserWithSecret } from './user.types';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private readonly users: Model<User>) {}

  async existsByEmail(email: string): Promise<boolean> {
    const existing = await this.users.exists({ email: normalizeEmail(email) });
    return existing !== null;
  }

  async create(input: CreateUserInput): Promise<PublicUser> {
    try {
      const user = await this.users.create({
        email: normalizeEmail(input.email),
        name: input.name.trim(),
        passwordHash: input.passwordHash,
      });
      return toPublic(user);
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        throw new ConflictException('An account with this email already exists');
      }
      if (isValidationError(error)) {
        throw new BadRequestException('The account details are not valid');
      }
      throw error;
    }
  }

  async findByEmail(email: string): Promise<UserWithSecret | null> {
    const user = await this.users.findOne({ email: normalizeEmail(email) }).select('+passwordHash').exec();
    if (!user?.passwordHash) return null;
    return { ...toPublic(user), passwordHash: user.passwordHash };
  }

  async findById(id: string): Promise<PublicUser | null> {
    if (!isObjectId(id)) return null;
    const user = await this.users.findById(id).exec();
    return user ? toPublic(user) : null;
  }
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function toPublic(user: UserDocument): PublicUser {
  return { id: user.id, email: user.email, name: user.name };
}

function isObjectId(id: string): boolean {
  if (!Types.ObjectId.isValid(id)) return false;
  return new Types.ObjectId(id).toHexString() === id.toLowerCase();
}

function isDuplicateKeyError(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) return false;
  const candidate = error as { code?: unknown; codeName?: unknown };
  return candidate.code === 11000 || candidate.codeName === 'DuplicateKey';
}

function isValidationError(error: unknown): boolean {
  return typeof error === 'object' && error !== null && (error as { name?: unknown }).name === 'ValidationError';
}
