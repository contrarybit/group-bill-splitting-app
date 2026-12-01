import AsyncStorage from '@react-native-async-storage/async-storage';
import { createJSONStorage, type StateStorage } from 'zustand/middleware';

let errorListener: ((err: unknown) => void) | null = null;

export function setStorageErrorListener(listener: ((err: unknown) => void) | null): void {
  errorListener = listener;
}

function notifyStorageError(err: unknown): void {
  errorListener?.(err);
}

export function reportStorageError(err: unknown): void {
  notifyStorageError(err);
}

/**
 * AsyncStorage adapter wrapped in try/catch so storage failures never crash the app.
 */
export const safeAsyncStorage: StateStorage = {
  getItem: async (name: string): Promise<string | null> => {
    try {
      return await AsyncStorage.getItem(name);
    } catch (err) {
      notifyStorageError(err);
      return null;
    }
  },
  setItem: async (name: string, value: string): Promise<void> => {
    try {
      await AsyncStorage.setItem(name, value);
    } catch (err) {
      notifyStorageError(err);
    }
  },
  removeItem: async (name: string): Promise<void> => {
    try {
      await AsyncStorage.removeItem(name);
    } catch (err) {
      notifyStorageError(err);
    }
  },
};

export function createSafeJSONStorage<T>() {
  return createJSONStorage<T>(() => safeAsyncStorage);
}
