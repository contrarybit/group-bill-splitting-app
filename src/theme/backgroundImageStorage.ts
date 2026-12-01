import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

const DATABASE_NAME = 'chia-tien-backgrounds';
const OBJECT_STORE_NAME = 'images';
const NATIVE_DIRECTORY_NAME = 'chia-tien-backgrounds';

export interface LoadedBackgroundImage {
  uri: string;
  dispose: () => void;
}

let databasePromise: Promise<IDBDatabase> | null = null;
const webImageCache = new Map<string, LoadedBackgroundImage>();

function assertImageId(imageId: string): void {
  if (!/^[a-z0-9-]+$/i.test(imageId)) {
    throw new Error('Invalid background image identifier.');
  }
}

function openDatabase(): Promise<IDBDatabase> {
  if (!globalThis.indexedDB) {
    return Promise.reject(new Error('IndexedDB is unavailable.'));
  }

  if (!databasePromise) {
    const request = globalThis.indexedDB.open(DATABASE_NAME, 1);
    databasePromise = new Promise<IDBDatabase>((resolve, reject) => {
      request.onupgradeneeded = () => {
        const database = request.result;
        if (!database.objectStoreNames.contains(OBJECT_STORE_NAME)) {
          database.createObjectStore(OBJECT_STORE_NAME);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error ?? new Error('Could not open image storage.'));
      request.onblocked = () => reject(new Error('Image storage upgrade is blocked.'));
    })
      .then((database) => {
        database.onversionchange = () => {
          database.close();
          databasePromise = null;
        };
        return database;
      })
      .catch((error: unknown) => {
        databasePromise = null;
        throw error;
      });
  }

  return databasePromise;
}

function nativeImageFile(imageId: string): File {
  assertImageId(imageId);
  return new File(new Directory(Paths.document, NATIVE_DIRECTORY_NAME), `${imageId}.jpg`);
}

async function saveToIndexedDb(imageId: string, uri: string): Promise<void> {
  const response = await fetch(uri);
  if (!response.ok) {
    throw new Error(`Could not read the processed image (${response.status}).`);
  }
  const blob = await response.blob();
  if (blob.size === 0) {
    throw new Error('The processed image is empty.');
  }

  const database = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(OBJECT_STORE_NAME, 'readwrite');
    transaction.objectStore(OBJECT_STORE_NAME).put(blob, imageId);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () =>
      reject(transaction.error ?? new Error('Could not save the background image.'));
    transaction.onabort = () =>
      reject(transaction.error ?? new Error('Background image save was cancelled.'));
  });
}

async function loadFromIndexedDb(imageId: string): Promise<LoadedBackgroundImage | null> {
  const cachedImage = webImageCache.get(imageId);
  if (cachedImage) {
    return cachedImage;
  }

  const database = await openDatabase();
  const blob = await new Promise<Blob | undefined>((resolve, reject) => {
    const transaction = database.transaction(OBJECT_STORE_NAME, 'readonly');
    const request = transaction.objectStore(OBJECT_STORE_NAME).get(imageId) as IDBRequest<
      Blob | undefined
    >;
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error('Could not load the background image.'));
  });

  if (!(blob instanceof Blob)) {
    return null;
  }

  const uri = URL.createObjectURL(blob);
  const image = { uri, dispose: () => undefined };
  webImageCache.set(imageId, image);
  return image;
}

async function deleteFromIndexedDb(imageId: string): Promise<void> {
  const database = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(OBJECT_STORE_NAME, 'readwrite');
    transaction.objectStore(OBJECT_STORE_NAME).delete(imageId);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () =>
      reject(transaction.error ?? new Error('Could not delete the background image.'));
    transaction.onabort = () =>
      reject(transaction.error ?? new Error('Background image delete was cancelled.'));
  });
  const cachedImage = webImageCache.get(imageId);
  if (cachedImage) {
    URL.revokeObjectURL(cachedImage.uri);
    webImageCache.delete(imageId);
  }
}

export async function saveBackgroundImage(imageId: string, uri: string): Promise<void> {
  assertImageId(imageId);
  if (Platform.OS === 'web') {
    await saveToIndexedDb(imageId, uri);
    return;
  }

  const directory = new Directory(Paths.document, NATIVE_DIRECTORY_NAME);
  if (!directory.exists) {
    directory.create({ idempotent: true, intermediates: true });
  }
  await new File(uri).copy(nativeImageFile(imageId));
}

export async function loadBackgroundImage(imageId: string): Promise<LoadedBackgroundImage | null> {
  assertImageId(imageId);
  if (Platform.OS === 'web') {
    return loadFromIndexedDb(imageId);
  }

  const file = nativeImageFile(imageId);
  return file.exists ? { uri: file.uri, dispose: () => undefined } : null;
}

export async function deleteBackgroundImage(imageId: string): Promise<void> {
  assertImageId(imageId);
  if (Platform.OS === 'web') {
    await deleteFromIndexedDb(imageId);
    return;
  }

  const file = nativeImageFile(imageId);
  if (file.exists) {
    file.delete();
  }
}

export function isStorageQuotaError(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) return false;
  const message = 'message' in error && typeof error.message === 'string' ? error.message : '';
  const name = 'name' in error && typeof error.name === 'string' ? error.name : '';
  return /quota|enospc|no space|insufficient storage/i.test(`${name} ${message}`);
}
