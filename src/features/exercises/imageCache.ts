import { Platform } from 'react-native';
import { Directory, File, Paths } from 'expo-file-system';
import { buildExerciseImageRemoteUrl } from '@/config/media';
import { exerciseRepository } from '@/db/repositories';

const ROOT_FOLDER = 'exercise-images';
const CONCURRENCY = 3;
const RETRY_DELAYS_MS = [15_000, 30_000, 60_000];

type Listener = () => void;

const pathListeners = new Map<string, Set<Listener>>();
let syncRunning = false;
let retryTimer: ReturnType<typeof setTimeout> | null = null;
let retryAttempt = 0;

function notifyPathReady(relativePath: string) {
  const listeners = pathListeners.get(relativePath);
  if (!listeners) return;
  for (const listener of listeners) {
    listener();
  }
}

function getSegments(relativePath: string): string[] {
  return relativePath
    .replace(/^\/+/, '')
    .split('/')
    .filter(Boolean);
}

function getDestinationFile(relativePath: string): File {
  const segments = getSegments(relativePath);
  return new File(Paths.document, ROOT_FOLDER, ...segments);
}

function getTempPartFile(relativePath: string): File {
  const segments = getSegments(relativePath);
  const last = segments[segments.length - 1] ?? 'img';
  const dirSegments = segments.slice(0, -1);
  return new File(Paths.document, ROOT_FOLDER, ...dirSegments, `${last}.part`);
}

function ensureParentDirectory(relativePath: string): void {
  const segments = getSegments(relativePath);
  const dirSegments = segments.slice(0, -1);
  const dir = new Directory(Paths.document, ROOT_FOLDER, ...dirSegments);
  if (!dir.exists) {
    dir.create({ intermediates: true, idempotent: true });
  }
}

/**
 * Validates that downloaded bytes form a complete JPEG, PNG or WebP image
 * so truncated files from interrupted downloads are never accepted as ready.
 */
function hasValidImageBytes(bytes: Uint8Array): boolean {
  const len = bytes.length;
  if (len < 16) return false;

  // JPEG: starts with FF D8 and ends with FF D9 (allowing small trailing padding)
  if (bytes[0] === 0xff && bytes[1] === 0xd8) {
    const searchStart = Math.max(2, len - 32);
    for (let i = len - 2; i >= searchStart; i -= 1) {
      if (bytes[i] === 0xff && bytes[i + 1] === 0xd9) {
        return true;
      }
    }
    return false;
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A ... IEND (49 45 4E 44)
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    const searchStart = Math.max(8, len - 32);
    for (let i = len - 4; i >= searchStart; i -= 1) {
      if (
        bytes[i] === 0x49 &&
        bytes[i + 1] === 0x45 &&
        bytes[i + 2] === 0x4e &&
        bytes[i + 3] === 0x44
      ) {
        return true;
      }
    }
    return false;
  }

  // WebP: RIFF <size:u32le> WEBP
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    const riffSize =
      bytes[4] | (bytes[5] << 8) | (bytes[6] << 16) | (bytes[7] << 24);
    return riffSize > 0 && len >= riffSize + 8;
  }

  return false;
}

async function isFileValidImage(file: File): Promise<boolean> {
  try {
    if (!file.exists || file.size < 16) return false;
    const bytes = await file.bytes();
    return hasValidImageBytes(bytes);
  } catch {
    return false;
  }
}

function safeDelete(file: File): void {
  try {
    if (file.exists) {
      file.delete();
    }
  } catch {
    // ignore cleanup error
  }
}

function clearRetryTimer(): void {
  if (retryTimer !== null) {
    clearTimeout(retryTimer);
    retryTimer = null;
  }
}

function scheduleRetry(): void {
  clearRetryTimer();
  const delay = RETRY_DELAYS_MS[Math.min(retryAttempt, RETRY_DELAYS_MS.length - 1)];
  retryAttempt += 1;
  retryTimer = setTimeout(() => {
    retryTimer = null;
    startExerciseImageSync();
  }, delay);
}

/**
 * Returns the local file URI if the image has already been downloaded,
 * or null if not yet available offline.
 */
export function getLocalExerciseImageUri(relativePath: string | null): string | null {
  if (!relativePath) return null;

  if (Platform.OS === 'web') {
    return buildExerciseImageRemoteUrl(relativePath);
  }

  try {
    const file = getDestinationFile(relativePath);
    if (file.exists && file.size > 0) {
      return file.uri;
    }
    return null;
  } catch {
    return null;
  }
}

export function subscribeExerciseImage(
  relativePath: string | null,
  listener: Listener,
): () => void {
  if (!relativePath) return () => {};
  let set = pathListeners.get(relativePath);
  if (!set) {
    set = new Set();
    pathListeners.set(relativePath, set);
  }
  set.add(listener);

  return () => {
    const current = pathListeners.get(relativePath);
    if (!current) return;
    current.delete(listener);
    if (current.size === 0) {
      pathListeners.delete(relativePath);
    }
  };
}

/**
 * Deletes a corrupted/unreadable cached image and triggers a fresh background sync.
 */
export function invalidateExerciseImage(relativePath: string | null): void {
  if (Platform.OS === 'web' || !relativePath) return;
  try {
    safeDelete(getDestinationFile(relativePath));
    safeDelete(getTempPartFile(relativePath));
  } catch {
    // ignore
  }
  retryAttempt = 0;
  startExerciseImageSync();
}

async function downloadSingleImage(relativePath: string): Promise<boolean> {
  if (Platform.OS === 'web') return true;

  const dest = getDestinationFile(relativePath);
  const temp = getTempPartFile(relativePath);

  if (await isFileValidImage(dest)) {
    safeDelete(temp);
    return true;
  }

  try {
    ensureParentDirectory(relativePath);
    safeDelete(temp);

    const remoteUrl = buildExerciseImageRemoteUrl(relativePath);
    await File.downloadFileAsync(remoteUrl, temp, { idempotent: true });

    if (!(await isFileValidImage(temp))) {
      safeDelete(temp);
      return false;
    }

    safeDelete(dest);
    await temp.move(dest);
    notifyPathReady(relativePath);
    return true;
  } catch {
    safeDelete(temp);
    return false;
  }
}

export function stopExerciseImageSync(): void {
  clearRetryTimer();
  retryAttempt = 0;
}

/**
 * Downloads missing or previously corrupted catalog exercise photos in small
 * background batches using atomic .part files. Automatically retries with
 * backoff when offline so photos finish downloading once connectivity returns.
 */
export function startExerciseImageSync(options?: { resetBackoff?: boolean }): void {
  if (Platform.OS === 'web') {
    return;
  }

  if (options?.resetBackoff) {
    retryAttempt = 0;
  }

  if (syncRunning) {
    return;
  }

  clearRetryTimer();
  syncRunning = true;

  (async () => {
    let anyFailed = false;

    try {
      const paths = await exerciseRepository.listCatalogImagePaths();
      const missing: string[] = [];

      for (const rel of paths) {
        const file = getDestinationFile(rel);
        const valid = await isFileValidImage(file);
        if (!valid) {
          // Purge any previously saved incomplete/corrupted file so it recovers
          safeDelete(file);
          safeDelete(getTempPartFile(rel));
          missing.push(rel);
        }
      }

      if (missing.length === 0) {
        retryAttempt = 0;
        return;
      }

      let cursor = 0;
      const worker = async () => {
        while (cursor < missing.length) {
          const currentIndex = cursor;
          cursor += 1;
          const ok = await downloadSingleImage(missing[currentIndex]);
          if (!ok) {
            anyFailed = true;
          }
          // Small yield between downloads to keep UI responsive
          await new Promise((resolve) => setTimeout(resolve, 40));
        }
      };

      const workers = Array.from(
        { length: Math.min(CONCURRENCY, missing.length) },
        () => worker(),
      );
      await Promise.all(workers);

      if (!anyFailed) {
        retryAttempt = 0;
      }
    } catch {
      anyFailed = true;
    } finally {
      syncRunning = false;
      if (anyFailed) {
        scheduleRetry();
      }
    }
  })();
}
