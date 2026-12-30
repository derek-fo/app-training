import { Platform } from 'react-native';
import { Directory, File, Paths } from 'expo-file-system';
import { buildExerciseImageRemoteUrl } from '@/config/media';
import { exerciseRepository } from '@/db/repositories';

const ROOT_FOLDER = 'exercise-images';
const MANIFEST_FILENAME = '.validated-v1.json';
const CONCURRENCY = 3;
const RETRY_DELAYS_MS = [15_000, 30_000, 60_000];
const MAX_REPAIR_ATTEMPTS = 2;

type Listener = () => void;

const pathListeners = new Map<string, Set<Listener>>();
const validatedSizes = new Map<string, number>();
const repairAttempts = new Map<string, number>();
const repairInFlight = new Set<string>();

let manifestLoaded = false;
let syncAllowed = false;
let syncGeneration = 0;
let activeGeneration: number | null = null;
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

function getTempPartFile(relativePath: string, suffix = '.part'): File {
  const segments = getSegments(relativePath);
  const last = segments[segments.length - 1] ?? 'img';
  const dirSegments = segments.slice(0, -1);
  return new File(Paths.document, ROOT_FOLDER, ...dirSegments, `${last}${suffix}`);
}

function getRootDirectory(): Directory {
  return new Directory(Paths.document, ROOT_FOLDER);
}

function getManifestFile(): File {
  return new File(Paths.document, ROOT_FOLDER, MANIFEST_FILENAME);
}

function ensureRootDirectory(): void {
  const dir = getRootDirectory();
  if (!dir.exists) {
    dir.create({ intermediates: true, idempotent: true });
  }
}

function ensureParentDirectory(relativePath: string): void {
  const segments = getSegments(relativePath);
  const dirSegments = segments.slice(0, -1);
  const dir = new Directory(Paths.document, ROOT_FOLDER, ...dirSegments);
  if (!dir.exists) {
    dir.create({ intermediates: true, idempotent: true });
  }
}

async function loadValidatedManifestOnce(): Promise<void> {
  if (manifestLoaded || Platform.OS === 'web') return;
  manifestLoaded = true;

  try {
    const manifestFile = getManifestFile();
    if (!manifestFile.exists || manifestFile.size === 0) return;

    const raw = await manifestFile.text();
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
        if (typeof value === 'number' && Number.isFinite(value) && value >= 16) {
          validatedSizes.set(key, value);
        }
      }
    }
  } catch {
    // Corrupted manifest: will re-validate existing files once and rewrite
    validatedSizes.clear();
  }
}

async function saveValidatedManifest(): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    ensureRootDirectory();
    const payload: Record<string, number> = {};
    for (const [key, size] of validatedSizes.entries()) {
      payload[key] = size;
    }

    const temp = new File(Paths.document, ROOT_FOLDER, `${MANIFEST_FILENAME}.part`);
    const dest = getManifestFile();
    safeDelete(temp);
    await temp.write(JSON.stringify(payload));
    safeDelete(dest);
    await temp.move(dest);
  } catch {
    // Non-fatal: in-memory map still prevents re-reads during this session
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

function scheduleRetry(expectedGeneration: number): void {
  clearRetryTimer();
  if (!syncAllowed || expectedGeneration !== syncGeneration) return;

  const delay = RETRY_DELAYS_MS[Math.min(retryAttempt, RETRY_DELAYS_MS.length - 1)];
  retryAttempt += 1;
  retryTimer = setTimeout(() => {
    retryTimer = null;
    if (!syncAllowed || expectedGeneration !== syncGeneration) return;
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
 * Attempts to re-download a fresh copy of an image that failed to render on screen.
 * Never deletes the existing cached file until a new, byte-validated copy is ready
 * (so a good photo is never lost offline), and caps attempts per session to avoid loops.
 */
export function requestExerciseImageRepair(relativePath: string | null): void {
  if (Platform.OS === 'web' || !relativePath || !syncAllowed) return;

  const attempts = repairAttempts.get(relativePath) ?? 0;
  if (attempts >= MAX_REPAIR_ATTEMPTS || repairInFlight.has(relativePath)) {
    return;
  }

  const expectedGen = syncGeneration;
  repairAttempts.set(relativePath, attempts + 1);
  repairInFlight.add(relativePath);

  (async () => {
    const dest = getDestinationFile(relativePath);
    const temp = getTempPartFile(relativePath, '.repair.part');

    try {
      ensureParentDirectory(relativePath);
      safeDelete(temp);

      const remoteUrl = buildExerciseImageRemoteUrl(relativePath);
      await File.downloadFileAsync(remoteUrl, temp, { idempotent: true });

      if (!syncAllowed || expectedGen !== syncGeneration) {
        safeDelete(temp);
        return;
      }

      if (!(await isFileValidImage(temp))) {
        safeDelete(temp);
        return;
      }

      // Only replace the existing file once the new copy is completely downloaded and valid
      safeDelete(dest);
      await temp.move(dest);

      if (dest.exists && dest.size >= 16) {
        validatedSizes.set(relativePath, dest.size);
        await saveValidatedManifest();
        notifyPathReady(relativePath);
      }
    } catch {
      // Offline or download failure: remove only the temp file, preserving any existing photo
      safeDelete(temp);
    } finally {
      repairInFlight.delete(relativePath);
    }
  })();
}

async function downloadSingleImage(
  relativePath: string,
  generation: number,
  isCancelled: () => boolean,
): Promise<boolean> {
  if (Platform.OS === 'web' || isCancelled()) return true;

  const dest = getDestinationFile(relativePath);
  const temp = getTempPartFile(relativePath, `.g${generation}.part`);

  if (
    dest.exists &&
    dest.size >= 16 &&
    validatedSizes.get(relativePath) === dest.size
  ) {
    safeDelete(temp);
    return true;
  }

  try {
    ensureParentDirectory(relativePath);
    safeDelete(temp);

    const remoteUrl = buildExerciseImageRemoteUrl(relativePath);
    await File.downloadFileAsync(remoteUrl, temp, { idempotent: true });

    if (isCancelled()) {
      safeDelete(temp);
      return false;
    }

    if (!(await isFileValidImage(temp))) {
      safeDelete(temp);
      return false;
    }

    safeDelete(dest);
    await temp.move(dest);

    if (dest.exists && dest.size >= 16) {
      validatedSizes.set(relativePath, dest.size);
    }

    if (!isCancelled()) {
      notifyPathReady(relativePath);
    }
    return true;
  } catch {
    safeDelete(temp);
    return false;
  }
}

/**
 * Immediately stops any in-flight synchronization and cancels scheduled retries.
 */
export function stopExerciseImageSync(): void {
  syncAllowed = false;
  syncGeneration += 1;
  clearRetryTimer();
  retryAttempt = 0;
  repairAttempts.clear();
}

/**
 * Downloads missing or previously corrupted catalog exercise photos in small
 * background batches using atomic .part files. Validated files are tracked by
 * size in a local manifest so subsequent opens/focuses do not re-read all files.
 */
export function startExerciseImageSync(options?: { resetBackoff?: boolean }): void {
  if (Platform.OS === 'web') {
    return;
  }

  syncAllowed = true;

  if (options?.resetBackoff) {
    retryAttempt = 0;
  }

  if (activeGeneration === syncGeneration) {
    return;
  }

  clearRetryTimer();
  const myGen = syncGeneration;
  activeGeneration = myGen;
  const isCancelled = () => !syncAllowed || myGen !== syncGeneration;

  (async () => {
    let anyFailed = false;
    let manifestDirty = false;

    try {
      await loadValidatedManifestOnce();
      if (isCancelled()) return;

      const paths = await exerciseRepository.listCatalogImagePaths();
      if (isCancelled()) return;

      const missing: string[] = [];

      for (const rel of paths) {
        if (isCancelled()) return;

        const file = getDestinationFile(rel);
        const exists = file.exists;
        const size = exists ? file.size : 0;

        // Fast path: already validated in this or a previous session with the same byte size
        if (exists && size >= 16 && validatedSizes.get(rel) === size) {
          continue;
        }

        if (exists && size >= 16) {
          // Validate pre-existing file once (catches broken files saved before atomic downloads)
          const valid = await isFileValidImage(file);
          if (isCancelled()) return;

          if (valid) {
            validatedSizes.set(rel, size);
            manifestDirty = true;
            continue;
          }
        }

        // Missing or previously corrupted file: remove broken file and queue for download
        safeDelete(file);
        safeDelete(getTempPartFile(rel));
        if (validatedSizes.delete(rel)) {
          manifestDirty = true;
        }
        missing.push(rel);
      }

      if (manifestDirty && !isCancelled()) {
        await saveValidatedManifest();
        manifestDirty = false;
      }

      if (missing.length === 0 || isCancelled()) {
        if (!isCancelled()) {
          retryAttempt = 0;
        }
        return;
      }

      let cursor = 0;
      const worker = async () => {
        while (cursor < missing.length) {
          if (isCancelled()) return;
          const currentIndex = cursor;
          cursor += 1;
          const ok = await downloadSingleImage(
            missing[currentIndex],
            myGen,
            isCancelled,
          );
          if (isCancelled()) return;
          if (ok) {
            manifestDirty = true;
          } else {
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

      if (manifestDirty) {
        await saveValidatedManifest();
        manifestDirty = false;
      }

      if (!anyFailed && !isCancelled()) {
        retryAttempt = 0;
      }
    } catch {
      if (!isCancelled()) {
        anyFailed = true;
      }
    } finally {
      if (manifestDirty) {
        await saveValidatedManifest();
      }
      if (activeGeneration === myGen) {
        activeGeneration = null;
      }
      if (anyFailed && !isCancelled()) {
        scheduleRetry(myGen);
      }
    }
  })();
}
