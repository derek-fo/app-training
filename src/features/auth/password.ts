import * as Crypto from 'expo-crypto';

const SALT_BYTES = 16;
const HASH_ROUNDS = 1000;

function bytesToHex(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i++) {
    out += bytes[i].toString(16).padStart(2, '0');
  }
  return out;
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function generateSalt(): Promise<string> {
  const bytes = await Crypto.getRandomBytesAsync(SALT_BYTES);
  return bytesToHex(bytes);
}

/**
 * Derives a salted SHA-256 hash using iterated stretching.
 * Plain-text passwords are never stored or logged.
 */
export async function hashPassword(password: string, salt: string): Promise<string> {
  let current = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    `${salt}:${password}`,
  );

  for (let i = 1; i < HASH_ROUNDS; i++) {
    current = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      `${salt}:${current}`,
    );
  }

  return current;
}

export async function verifyPassword(
  password: string,
  salt: string,
  expectedHash: string,
): Promise<boolean> {
  const computed = await hashPassword(password, salt);
  return timingSafeEqual(computed, expectedHash);
}
