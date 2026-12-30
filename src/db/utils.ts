import * as Crypto from 'expo-crypto';

export function createId(): string {
  return Crypto.randomUUID();
}

export function nowUtcIso(): string {
  return new Date().toISOString();
}

/**
 * Returns the Monday in YYYY-MM-DD format using the device's local timezone
 * (week runs Monday to Sunday). Timestamps elsewhere remain in UTC.
 */
export function getLocalWeekStart(date: Date = new Date()): string {
  const local = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = local.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  local.setDate(local.getDate() + diffToMonday);

  const year = local.getFullYear();
  const month = String(local.getMonth() + 1).padStart(2, '0');
  const dayOfMonth = String(local.getDate()).padStart(2, '0');
  return `${year}-${month}-${dayOfMonth}`;
}

export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}
