import { Types } from 'mongoose';

export interface CursorPage<T> {
  items: T[];
  nextCursor: string | null;
}

export function parseLimit(raw: unknown, fallback = 20): number {
  const value = typeof raw === 'string' ? Number(raw) : fallback;
  if (!Number.isFinite(value)) {
    return fallback;
  }
  return Math.min(50, Math.max(1, Math.floor(value)));
}

export function cursorFilter(cursor: unknown): { _id?: { $lt: Types.ObjectId } } {
  if (typeof cursor !== 'string' || !Types.ObjectId.isValid(cursor)) {
    return {};
  }
  return { _id: { $lt: new Types.ObjectId(cursor) } };
}

export function toCursorPage<T extends { _id: Types.ObjectId }>(
  docs: T[],
  limit: number,
): CursorPage<T> {
  const hasMore = docs.length > limit;
  const items = hasMore ? docs.slice(0, limit) : docs;
  const last = items[items.length - 1];
  return {
    items,
    nextCursor: hasMore && last ? last._id.toString() : null,
  };
}
