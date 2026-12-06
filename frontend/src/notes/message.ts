import { ApiError } from '../api/client';

export function messageFrom(cause: unknown): string {
  return cause instanceof ApiError ? cause.message : 'Something went wrong. Try again.';
}
