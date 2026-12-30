import { Platform } from 'react-native';
import { Directory, File, Paths } from 'expo-file-system';
import { buildExerciseImageRemoteUrl } from '@/config/media';
import { exerciseRepository } from '@/db/repositories';

const ROOT_FOLDER = 'exercise-images';
const CONCURRENCY = 3;

type Listener = () => void;

const pathListeners = new Map<string, Set<Listener>>();
let syncRunning = false;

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

function ensureParentDirectory(relativePath: string): void {
  const segments = getSegments(relativePath);
  const dirSegments = segments.slice(0, -1);
  const dir = new Directory(Paths.document, ROOT_FOLDER, ...dirSegments);
  if (!dir.exists) {
    dir.create({ intermediates: true, idempotent: true });
  }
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

async function downloadSingleImage(relativePath: string): Promise<void> {
  if (Platform.OS === 'web') return;

  const dest = getDestinationFile(relativePath);
  if (dest.exists && dest.size > 0) {
    return;
  }

  try {
    ensureParentDirectory(relativePath);
    // Clean any zero-byte or partial file left from an interrupted download
    if (dest.exists) {
      dest.delete();
    }

    const remoteUrl = buildExerciseImageRemoteUrl(relativePath);
    await File.downloadFileAsync(remoteUrl, dest, { idempotent: true });

    if (dest.exists && dest.size > 0) {
      notifyPathReady(relativePath);
    } else if (dest.exists) {
      dest.delete();
    }
  } catch {
    // On Android a failed stream may leave a partial file — remove it so next launch retries cleanly
    try {
      if (dest.exists) {
        dest.delete();
      }
    } catch {
      // ignore cleanup error
    }
  }
}

/**
 * Downloads missing catalog exercise photos in small background batches
 * without blocking the UI. Safe to call on every authenticated app open.
 */
export function startExerciseImageSync(): void {
  if (Platform.OS === 'web' || syncRunning) {
    return;
  }

  syncRunning = true;

  (async () => {
    try {
      const paths = await exerciseRepository.listCatalogImagePaths();
      const missing = paths.filter((rel) => {
        try {
          const file = getDestinationFile(rel);
          return !file.exists || file.size === 0;
        } catch {
          return true;
        }
      });

      let cursor = 0;
      const worker = async () => {
        while (cursor < missing.length) {
          const currentIndex = cursor;
          cursor += 1;
          await downloadSingleImage(missing[currentIndex]);
          // Small yield between downloads to keep UI completely responsive
          await new Promise((resolve) => setTimeout(resolve, 40));
        }
      };

      const workers = Array.from(
        { length: Math.min(CONCURRENCY, missing.length) },
        () => worker(),
      );
      await Promise.all(workers);
    } catch {
      // Never crash or block app if offline
    } finally {
      syncRunning = false;
    }
  })();
}
