import { Prisma } from '@prisma/client';

export function toPrismaJsonObject(value: unknown): Prisma.InputJsonObject {
  const serialized = JSON.stringify(value);
  if (serialized === undefined) {
    throw new TypeError('Value cannot be represented as JSON');
  }

  const parsed: unknown = JSON.parse(serialized);
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new TypeError('Expected a JSON object');
  }

  return parsed as Prisma.InputJsonObject;
}
