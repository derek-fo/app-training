import * as Crypto from 'expo-crypto';

export function createId(): string {
  return Crypto.randomUUID();
}

export function nowUtcIso(): string {
  return new Date().toISOString();
}

/**
 * Returns the Monday (UTC) in YYYY-MM-DD format for the week containing `date`.
 */
export function getUtcWeekStart(date: Date = new Date()): string {
  const copy = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const day = copy.getUTCDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  copy.setUTCDate(copy.getUTCDate() + diffToMonday);
  return copy.toISOString().slice(0, 10);
}
