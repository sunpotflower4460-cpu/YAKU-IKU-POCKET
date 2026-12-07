import AsyncStorage from '@react-native-async-storage/async-storage';
import { StateStorage } from 'zustand/middleware';

export type StorageProblem = 'load' | 'save' | 'recovered' | null;

const backupName = (name: string) => `${name}.corrupt`;

/**
 * Storage adapter that never replaces saved data the app has not read.
 *
 * zustand's persist middleware writes the whole state on every change, so a
 * failed read followed by any update would overwrite the save with defaults.
 * Writes stay blocked until `allowWrites()` is called after a successful load.
 */
export function createPersistStorage({
  onWriteResult,
  onRecovered,
}: {
  onWriteResult: (ok: boolean) => void;
  onRecovered: () => void;
}) {
  let writable = false;

  const storage: StateStorage = {
    getItem: async (name) => {
      const raw = await AsyncStorage.getItem(name);
      if (raw === null) return null;
      try {
        JSON.parse(raw);
      } catch {
        // Unreadable for good: keep a copy before the app starts a new save.
        // If the copy fails this throws, and the original stays untouched.
        await AsyncStorage.setItem(backupName(name), raw);
        onRecovered();
        return null;
      }
      return raw;
    },
    setItem: async (name, value) => {
      if (!writable) return;
      try {
        await AsyncStorage.setItem(name, value);
        onWriteResult(true);
      } catch (error) {
        console.warn('[store] Failed to save:', error);
        onWriteResult(false);
      }
    },
    removeItem: (name) => AsyncStorage.removeItem(name),
  };

  return {
    storage,
    allowWrites: () => {
      writable = true;
    },
    discardBackup: (name: string) => AsyncStorage.removeItem(backupName(name)),
  };
}
